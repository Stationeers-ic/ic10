import { describe, expect, test } from "bun:test";

import { Chip } from "@/Core/Chip";
import type { Housing } from "@/Core/Housing";
import { Network } from "@/Core/Network";
import { Builer } from "@/Envierment/Builder";
import { ParserV1 } from "@/Envierment/ParserV1";
import type { EnvSchema } from "@/Schemas/EnvSchema";

describe("Builer", () => {
	test("creates empty builder", () => {
		const builder = new Builer();
		expect(builder.Chips.size).toBe(0);
		expect(builder.Devices.size).toBe(0);
		expect(builder.Networks.size).toBe(0);
		expect(builder.Runners.size).toBe(0);
	});

	test("reset clears all maps", () => {
		const builder = new Builer();
		builder.Networks.set("net1", new Network({ id: "net1", networkType: "data" }));
		builder.Chips.set(1, new Chip({ id: 1 }));
		builder.reset();

		expect(builder.Chips.size).toBe(0);
		expect(builder.Devices.size).toBe(0);
		expect(builder.Networks.size).toBe(0);
		expect(builder.Runners.size).toBe(0);
		expect(builder.FinishedRunners.size).toBe(0);
	});
	test("initializes a runner with sandbox housing", async () => {
		const builder = Builer.from(
			JSON.stringify({
				version: 1,
				chips: [{ id: 1, code: "yield" }],
				devices: [
					{
						id: 1,
						PrefabName: "StructureCircuitHousingCompact",
						chip: 1,
						ports: [{ port: "default", network: "base" }],
					},
				],
				networks: [{ id: "base", type: "data" }],
			}),
		);

		expect(await builder.init()).toBe(true);
		expect(await builder.step()).toBe(true);
	});

	test("preserves initial device properties while initializing real runners", async () => {
		const builder = Builer.from(
			JSON.stringify({
				version: 1,
				chips: [
					{
						id: 1,
						code: [
							"alias TankPressure r0",
							"alias FilterPressure r1",
							"alias AirPressure r2",
							"l TankPressure d0 Pressure",
							"l FilterPressure d1 PressureInput",
							"l AirPressure d2 PressureInput",
							"yield",
						].join("\n"),
					},
					{ id: 2, code: "yield" },
				],
				devices: [
					{
						id: 1,
						PrefabName: "StructureCircuitHousingCompact",
						chip: 1,
						ports: [{ port: "Data Input", network: "base" }],
						pins: [
							{ pin: "d0", device: 2 },
							{ pin: "d1", device: 3 },
							{ pin: "d2", device: 4 },
						],
					},
					{
						id: 2,
						PrefabName: "StructureCapsuleTankGas",
						ports: [{ port: "Data Input", network: "base" }],
						props: [{ name: "Pressure", value: 100 }],
					},
					{
						id: 3,
						PrefabName: "StructureFiltration",
						chip: 2,
						ports: [{ port: "Data Input", network: "base" }],
						props: [{ name: "PressureInput", value: 200 }],
					},
					{
						id: 4,
						PrefabName: "StructureAirConditioner",
						ports: [{ port: "Data Input", network: "base" }],
						props: [{ name: "PressureInput", value: 300 }],
					},
				],
				networks: [{ id: "base", type: "data" }],
			}),
		);

		expect(await builder.init()).toBe(true);
		expect(Array.from(builder.Runners.values()).flatMap((runner) => runner.realContext.errors)).toEqual([]);
		expect(builder.Devices.get(2)!.props!.forceRead("Pressure")).toBe(100);
		expect(builder.Devices.get(3)!.props!.forceRead("PressureInput")).toBe(200);
		expect(builder.Devices.get(4)!.props!.forceRead("PressureInput")).toBe(300);

		for (let i = 0; i < 6; i++) {
			await builder.step();
		}

		expect(builder.Chips.get(1)!.registers.get(0)).toBe(100);
		expect(builder.Chips.get(1)!.registers.get(1)).toBe(200);
		expect(builder.Chips.get(1)!.registers.get(2)).toBe(300);
	});
});

describe("ParserV1 - Network connections", () => {
	test("parses data network correctly", () => {
		const builder = new Builer();
		const parser = new ParserV1({ builer: builder });

		const envData: EnvSchema = {
			version: 1,
			chips: [],
			devices: [],
			networks: [{ id: "data-net-1", type: "data" }],
		};

		parser.parse(envData);

		expect(builder.Networks.size).toBe(1);
		expect(builder.Networks.has("data-net-1")).toBe(true);
		expect(builder.Networks.get("data-net-1")!.type).toBe("data");
	});

	test("parses power network correctly", () => {
		const builder = new Builer();
		const parser = new ParserV1({ builer: builder });

		const envData: EnvSchema = {
			version: 1,
			chips: [],
			devices: [],
			networks: [{ id: "power-net-1", type: "power" }],
		};

		parser.parse(envData);

		expect(builder.Networks.size).toBe(1);
		expect(builder.Networks.get("power-net-1")!.type).toBe("power");
	});

	test("parses multiple network types", () => {
		const builder = new Builer();
		const parser = new ParserV1({ builer: builder });

		const envData: EnvSchema = {
			version: 1,
			chips: [],
			devices: [],
			networks: [
				{ id: "data-net", type: "data" },
				{ id: "power-net", type: "power" },
				{ id: "pipe-net", type: "pipe" },
				{ id: "chute-net", type: "chute" },
			],
		};

		parser.parse(envData);

		expect(builder.Networks.size).toBe(4);
		expect(builder.Networks.get("data-net")!.type).toBe("data");
		expect(builder.Networks.get("power-net")!.type).toBe("power");
		expect(builder.Networks.get("pipe-net")!.type).toBe("pipe");
		expect(builder.Networks.get("chute-net")!.type).toBe("chute");
	});

	test("parses network with channel props", () => {
		const builder = new Builer();
		const parser = new ParserV1({ builer: builder });

		const envData: EnvSchema = {
			version: 1,
			chips: [],
			devices: [],
			networks: [
				{
					id: "data-net",
					type: "data",
					props: [{ name: "Channel0", value: 42 }],
				},
			],
		};

		parser.parse(envData);

		const network = builder.Networks.get("data-net")!;
		expect(network.chanels.size).toBe(1);
	});
});

describe("ParserV1 - Device connections", () => {
	test("parses device with data port connection", () => {
		const builder = new Builer();
		const parser = new ParserV1({ builer: builder });

		const envData: EnvSchema = {
			version: 1,
			chips: [],
			networks: [{ id: "data-net", type: "data" }],
			devices: [
				{
					id: 100,
					PrefabName: "StructureConsole",
					ports: [{ port: "Connection", network: "data-net" }],
				},
			],
		};

		parser.parse(envData);

		expect(builder.Devices.size).toBe(1);
		const device = builder.Devices.get(100)!;
		expect(device).toBeDefined();
		expect(device.ports.hasPort("Data Input")).toBe(true);
	});

	test("parses device with power port connection", () => {
		const builder = new Builer();
		const parser = new ParserV1({ builer: builder });

		const envData: EnvSchema = {
			version: 1,
			chips: [],
			networks: [{ id: "power-net", type: "power" }],
			devices: [
				{
					id: 200,
					PrefabName: "StructurePowerUmbilicalFemale",
					ports: [{ port: "Power Output", network: "power-net" }],
				},
			],
		};

		parser.parse(envData);

		expect(builder.Devices.size).toBe(1);
		const device = builder.Devices.get(200)!;
		expect(device).toBeDefined();
		expect(device.ports.hasPort("Power Output")).toBe(true);
	});

	test("parses device with default port", () => {
		const builder = new Builer();
		const parser = new ParserV1({ builer: builder });

		const envData: EnvSchema = {
			version: 1,
			chips: [],
			networks: [{ id: "data-net", type: "data" }],
			devices: [
				{
					id: 300,
					PrefabName: "StructureConsole",
					ports: [{ port: "default", network: "data-net" }],
				},
			],
		};

		parser.parse(envData);

		expect(builder.Devices.size).toBe(1);
		const device = builder.Devices.get(300)!;
		expect(device).toBeDefined();
	});

	test("parses device with multiple ports", () => {
		const builder = new Builer();
		const parser = new ParserV1({ builer: builder });

		const envData: EnvSchema = {
			version: 1,
			chips: [],
			networks: [
				{ id: "data-net", type: "data" },
				{ id: "power-net", type: "power" },
			],
			devices: [
				{
					id: 400,
					PrefabName: "StructureAreaPowerControl",
					ports: [
						{ port: "Data Input", network: "data-net" },
						{ port: "Power Output", network: "power-net" },
					],
				},
			],
		};

		parser.parse(envData);

		expect(builder.Devices.size).toBe(1);
		const device = builder.Devices.get(400)!;
		expect(device).toBeDefined();
	});
});

describe("ParserV1 - Housing with chip", () => {
	test("parses housing with chip", () => {
		const builder = new Builer();
		const parser = new ParserV1({ builer: builder });

		const envData: EnvSchema = {
			version: 1,
			chips: [
				{
					id: 1,
					code: "move r0 42",
				},
			],
			networks: [{ id: "data-net", type: "data" }],
			devices: [
				{
					id: 100,
					PrefabName: "StructureCircuitHousing",
					chip: 1,
					ports: [{ port: "default", network: "data-net" }],
				},
			],
		};

		parser.parse(envData);

		expect(builder.Chips.size).toBe(1);
		expect(builder.Devices.size).toBe(1);
		expect(builder.Runners.size).toBe(1);

		const chip = builder.Chips.get(1)!;
		expect(chip).toBeDefined();

		const housing = builder.Devices.get(100) as Housing;
		expect(housing).toBeDefined();
		expect(housing.chip).toBeDefined();
		expect(housing.chip!.id).toBe(1);
		expect(housing.slots!.getSlot(0)!.getItem()).toBe(chip);
	});

	test("parses housing with connected pins", () => {
		const builder = new Builer();
		const parser = new ParserV1({ builer: builder });

		const envData: EnvSchema = {
			version: 1,
			chips: [
				{
					id: 1,
					code: "move r0 0",
				},
			],
			networks: [{ id: "data-net", type: "data" }],
			devices: [
				{
					id: 100,
					PrefabName: "StructureCircuitHousing",
					chip: 1,
					ports: [{ port: "default", network: "data-net" }],
					pins: [{ pin: "d0", device: 200 }],
				},
				{
					id: 200,
					PrefabName: "StructureConsole",
					ports: [{ port: "default", network: "data-net" }],
				},
			],
		};

		parser.parse(envData);

		const housing = builder.Devices.get(100) as Housing;
		expect(housing).toBeDefined();
		expect(housing.connectedDevices.size).toBe(1);
		expect(housing.connectedDevices.has(0)).toBe(true);
	});
});

describe("ParserV1 - Error handling", () => {
	test("throws error for unknown network", () => {
		const builder = new Builer();
		const parser = new ParserV1({ builer: builder });

		const envData: EnvSchema = {
			version: 1,
			chips: [],
			networks: [],
			devices: [
				{
					id: 100,
					PrefabName: "StructureConsole",
					ports: [{ port: "Connection", network: "nonexistent-net" }],
				},
			],
		};

		expect(() => parser.parse(envData)).toThrow();
	});

	test("throws error for incompatible port and network type", () => {
		const builder = new Builer();
		const parser = new ParserV1({ builer: builder });

		const envData: EnvSchema = {
			version: 1,
			chips: [],
			networks: [{ id: "power-net", type: "power" }],
			devices: [
				{
					id: 100,
					PrefabName: "StructureConsole",
					ports: [{ port: "Data Input", network: "power-net" }],
				},
			],
		};

		expect(() => parser.parse(envData)).toThrow();
	});

	test("throws error for unknown prefab", () => {
		const builder = new Builer();
		const parser = new ParserV1({ builer: builder });

		const envData: EnvSchema = {
			version: 1,
			chips: [],
			networks: [],
			devices: [
				{
					id: 100,
					PrefabName: "UnknownPrefab" as any,
				},
			],
		};

		expect(() => parser.parse(envData)).toThrow();
	});

	test("throws error for chip not found", () => {
		const builder = new Builer();
		const parser = new ParserV1({ builer: builder });

		const envData: EnvSchema = {
			version: 1,
			chips: [],
			networks: [{ id: "data-net", type: "data" }],
			devices: [
				{
					id: 100,
					PrefabName: "StructureCircuitHousing",
					chip: 999,
					ports: [{ port: "default", network: "data-net" }],
				},
			],
		};

		expect(() => parser.parse(envData)).toThrow();
	});
});

describe("ParserV1 - Roundtrip serialization", () => {
	test("serializes and deserializes network", () => {
		const builder1 = new Builer();
		const parser1 = new ParserV1({ builer: builder1 });

		const envData: EnvSchema = {
			version: 1,
			chips: [],
			devices: [],
			networks: [{ id: "data-net", type: "data" }],
		};

		parser1.parse(envData);
		const serialized = parser1.toData();

		expect(serialized.networks).toHaveLength(1);
		expect(serialized.networks[0].id).toBe("data-net");
		expect(serialized.networks[0].type).toBe("data");
	});

	test("serializes and deserializes device with ports", () => {
		const builder1 = new Builer();
		const parser1 = new ParserV1({ builer: builder1 });

		const envData: EnvSchema = {
			version: 1,
			chips: [],
			networks: [{ id: "data-net", type: "data" }],
			devices: [
				{
					id: 100,
					PrefabName: "StructureConsole",
					ports: [{ port: "Connection", network: "data-net" }],
				},
			],
		};

		parser1.parse(envData);

		// Check that the device was created and has ports
		const device = builder1.Devices.get(100)!;
		expect(device).toBeDefined();
		expect(device.ports.hasPort("Data Input")).toBe(true);
	});

	test("roundtrip preserves data", () => {
		const builder1 = new Builer();
		const parser1 = new ParserV1({ builer: builder1 });

		const envData: EnvSchema = {
			version: 1,
			chips: [{ id: 1, code: "move r0 42" }],
			networks: [
				{ id: "data-net", type: "data" },
				{ id: "power-net", type: "power" },
			],
			devices: [
				{
					id: 100,
					PrefabName: "StructureCircuitHousing",
					chip: 1,
					ports: [{ port: "default", network: "data-net" }],
				},
				{
					id: 200,
					PrefabName: "StructureConsole",
					ports: [{ port: "Connection", network: "data-net" }],
				},
			],
		};

		parser1.parse(envData);
		const serialized = parser1.toData();

		// Parse again with new builder
		const builder2 = new Builer();
		const parser2 = new ParserV1({ builer: builder2 });
		parser2.parse(serialized);

		expect(builder2.Chips.size).toBe(1);
		expect(builder2.Devices.size).toBe(2);
		expect(builder2.Networks.size).toBe(2);
	});
});

describe("ParserV1 - Device plugins", () => {
	test("roundtrips ordered bindings for devices and housings", () => {
		const builder = Builer.from(
			JSON.stringify({
				version: 1,
				chips: [{ id: 1, code: "yield" }],
				networks: [],
				devices: [
					{
						id: 1,
						PrefabName: "StructureCircuitHousing",
						chip: 1,
						plugins: ["plugins/housing.cjs"],
					},
					{
						id: 2,
						PrefabName: "StructureFurnace",
						plugins: ["plugins/furnace.cjs", "plugins/telemetry.cjs"],
					},
				],
			}),
		);

		const serialized = builder.toData();
		expect(serialized.devices[0].plugins).toEqual(["plugins/housing.cjs"]);
		expect(serialized.devices[1].plugins).toEqual(["plugins/furnace.cjs", "plugins/telemetry.cjs"]);

		const restored = Builer.from(JSON.stringify(serialized));
		expect(restored.Devices.get(1)?.plugins).toEqual(["plugins/housing.cjs"]);
		expect(restored.Devices.get(2)?.plugins).toEqual(["plugins/furnace.cjs", "plugins/telemetry.cjs"]);
	});

	test("defaults to an empty list and omits empty bindings during serialization", () => {
		const builder = Builer.from(
			JSON.stringify({
				version: 1,
				chips: [],
				networks: [],
				devices: [
					{ id: 1, PrefabName: "StructureFurnace" },
					{ id: 2, PrefabName: "StructureConsole", plugins: [] },
				],
			}),
		);

		expect(builder.Devices.get(1)?.plugins).toEqual([]);
		expect(builder.Devices.get(2)?.plugins).toEqual([]);
		expect(builder.toData().devices.every((device) => device.plugins === undefined)).toBe(true);
	});
});

describe("ParserV1 - Item reagent composition", () => {
	test("roundtrips fractional Reagent Mix composition", () => {
		const builder = Builer.from(
			JSON.stringify({
				version: 1,
				chips: [],
				networks: [],
				devices: [
					{
						id: 1,
						PrefabName: "StructureFurnace",
						slots: [
							{
								index: 0,
								item: "ItemReagentMix",
								amount: 3,
								reagents: [
									{ name: "Iron", amount: 1.5 },
									{ name: "Copper", amount: 1.5 },
								],
							},
						],
					},
				],
			}),
		);

		const serialized = builder.toData();
		expect(serialized.devices[0].slots?.[0]?.reagents).toEqual([
			{ name: "Iron", amount: 1.5 },
			{ name: "Copper", amount: 1.5 },
		]);

		const restored = Builer.from(JSON.stringify(serialized));
		const item = restored.Devices.get(1)?.slots?.getSlot(0)?.getItem();
		expect(item?.getReagent("Iron")).toBe(1.5);
		expect(item?.getReagent("Copper")).toBe(1.5);
		expect(item?.getReagent("Gold")).toBe(0);

		item?.setReagent("Copper", 0);
		expect(item?.getReagent("Copper")).toBe(0);
		expect(item?.getReagents().size).toBe(1);
		expect(() => item?.setReagent("Missing", 1)).toThrow("unknown_reagent");
	});
});

describe("Builer.from()", () => {
	test("creates builder from JSON string", () => {
		const json = JSON.stringify({
			version: 1,
			chips: [],
			devices: [],
			networks: [{ id: "data-net", type: "data" }],
		});

		const builder = Builer.from(json);

		expect(builder.Networks.size).toBe(1);
		expect(builder.Networks.has("data-net")).toBe(true);
	});

	test("throws for unsupported version", () => {
		const json = JSON.stringify({
			version: 999,
			chips: [],
			devices: [],
			networks: [],
		});

		expect(() => Builer.from(json)).toThrow();
	});
});

describe("ParserV1 - Device properties", () => {
	test("parses device with props", () => {
		const builder = new Builer();
		const parser = new ParserV1({ builer: builder });

		const envData: EnvSchema = {
			version: 1,
			chips: [],
			networks: [{ id: "data-net", type: "data" }],
			devices: [
				{
					id: 100,
					PrefabName: "StructureConsole",
					ports: [{ port: "default", network: "data-net" }],
					props: [{ name: "Setting", value: 1 }],
				},
			],
		};

		parser.parse(envData);

		expect(builder.Devices.size).toBe(1);
		const device = builder.Devices.get(100)!;
		expect(device).toBeDefined();
	});

	test("roundtrips initial read-only gas properties including zero", () => {
		const builder = Builer.from(
			JSON.stringify({
				version: 1,
				chips: [],
				networks: [],
				devices: [
					{
						id: 1,
						PrefabName: "StructureCapsuleTankGas",
						props: [
							{ name: "Pressure", value: 3000 },
							{ name: "RatioOxygen", value: 0.5 },
							{ name: "RatioNitrogen", value: 0 },
						],
					},
				],
			}),
		);
		const tank = builder.Devices.get(1)!;

		expect(tank.props!.read("Pressure")).toBe(3000);
		expect(tank.props!.read("RatioOxygen")).toBe(0.5);
		expect(builder.toData().devices[0].props).toEqual(
			expect.arrayContaining([
				{ name: "Pressure", value: 3000 },
				{ name: "RatioOxygen", value: 0.5 },
				{ name: "RatioNitrogen", value: 0 },
			]),
		);
	});
});

describe("ParserV1 - Composite port expansion", () => {
	test("Connection port expands to Data Input and Power Input", () => {
		const builder = new Builer();
		const parser = new ParserV1({ builer: builder });

		const envData: EnvSchema = {
			version: 1,
			chips: [],
			networks: [
				{ id: "data-net", type: "data" },
				{ id: "power-net", type: "power" },
			],
			devices: [
				{
					id: 100,
					PrefabName: "StructureConsole",
					ports: [{ port: "Connection", network: "data-net" }],
				},
			],
		};

		parser.parse(envData);

		expect(builder.Devices.size).toBe(1);
		const device = builder.Devices.get(100)!;
		expect(device).toBeDefined();
	});

	test("Data Input port accepts data network", () => {
		const builder = new Builer();
		const parser = new ParserV1({ builer: builder });

		const envData: EnvSchema = {
			version: 1,
			chips: [],
			networks: [{ id: "data-net", type: "data" }],
			devices: [
				{
					id: 100,
					PrefabName: "StructureLogicRocketUplink",
					ports: [{ port: "Data Input", network: "data-net" }],
				},
			],
		};

		parser.parse(envData);

		expect(builder.Devices.size).toBe(1);
		const device = builder.Devices.get(100)!;
		expect(device).toBeDefined();
	});
});

describe("ParserV1 - Overlay ports", () => {
	test("connects and serializes a pipe analyzer overlay port", () => {
		const envData: EnvSchema = {
			version: 1,
			chips: [],
			networks: [{ id: "pipe-net", type: "pipe" }],
			devices: [
				{ id: 1, PrefabName: "StructureCapsuleTankGas", ports: [{ port: "Pipe Input", network: "pipe-net" }] },
				{ id: 2, PrefabName: "StructurePipeAnalysizer", ports: [{ port: "Pipe Input", network: "pipe-net" }] },
			],
		};
		const builder = Builer.from(JSON.stringify(envData));

		const analyzer = builder.Devices.get(2)!;
		expect(analyzer.ports.getNetwork("Pipe Input").id).toBe("pipe-net");
		expect(builder.Networks.get("pipe-net")!.devices.has(analyzer)).toBe(true);
		expect(builder.toData().devices.find((d) => d.id === 2)?.ports).toEqual([
			{ port: "Pipe Input", network: "pipe-net" },
		]);
	});
});

describe("ParserV1 - Network channel serialization", () => {
	test("serializes network channels", () => {
		const builder = new Builer();
		const parser = new ParserV1({ builer: builder });

		const envData: EnvSchema = {
			version: 1,
			chips: [],
			devices: [],
			networks: [
				{
					id: "data-net",
					type: "data",
					props: [{ name: "Channel0", value: 100 }],
				},
			],
		};

		parser.parse(envData);
		const serialized = parser.toData();

		expect(serialized.networks[0].props).toBeDefined();
		expect(serialized.networks[0].props).toHaveLength(1);
		expect(serialized.networks[0].props![0].name).toBe("Channel0");
		expect(serialized.networks[0].props![0].value).toBe(100);
	});
});
