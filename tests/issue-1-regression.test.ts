import { describe, expect, spyOn, test } from "bun:test";

import type { StructureFiltration } from "@/Devices/StructureFiltration";
import { Builer } from "@/Envierment/Builder";

function environment(data: Record<string, unknown>): Builer {
	return Builer.from(JSON.stringify({ version: 1, chips: [], devices: [], networks: [], ...data }));
}

describe("Issue #1 core regressions", () => {
	test("places a Filtration chip in its programmable slot and migrates the legacy IC slot", () => {
		const builder = environment({
			chips: [{ id: 1, code: "yield" }],
			devices: [
				{
					id: 1,
					PrefabName: "StructureFiltration",
					chip: 1,
					slots: [
						{ index: 0, item: "ItemIntegratedCircuit10", amount: 1 },
						{ index: 1, item: "ItemGasFilterCarbonDioxide", amount: 2 },
					],
				},
			],
		});

		const filtration = builder.Devices.get(1) as StructureFiltration;
		const chip = builder.Chips.get(1)!;
		expect(filtration.chip).toBe(chip);
		expect(filtration.slots!.getSlot(0)!.hasItem()).toBe(false);
		expect(filtration.slots!.getSlot(1)!.getItem()?.count).toBe(2);
		expect(filtration.slots!.getSlot(2)!.getItem()).toBe(chip);

		const saved = builder.toData().devices[0];
		expect(saved.slots).toContainEqual({ index: 2, item: "ItemIntegratedCircuit10", amount: 1 });
		expect(saved.slots).not.toContainEqual({ index: 0, item: "ItemIntegratedCircuit10", amount: 1 });
	});

	test("runs a Filtration chip with pipe networks and no data network", async () => {
		const builder = environment({
			chips: [{ id: 1, code: "s db Setting -1\nl r0 db Setting\nyield" }],
			devices: [
				{
					id: 1,
					PrefabName: "StructureFiltration",
					chip: 1,
					ports: [{ port: "Pipe Input", network: "gas" }],
				},
			],
			networks: [{ id: "gas", type: "pipe" }],
		});

		expect(await builder.init()).toBe(true);
		const runner = builder.Runners.get(1)!;
		await runner.step();
		await runner.step();
		expect(builder.Chips.get(1)!.registers.get(0)).toBe(-1);
	});

	test("supports pipe, liquid pipe and cable overlay connections through roundtrip", () => {
		const builder = environment({
			devices: [
				{
					id: 1,
					PrefabName: "StructurePipeAnalysizer",
					ports: [
						{ port: "Data Input", network: "data" },
						{ port: "Pipe Input", network: "gas" },
					],
				},
				{
					id: 2,
					PrefabName: "StructureLiquidPipeAnalyzer",
					ports: [
						{ port: "Data Input", network: "data" },
						{ port: "Pipe Liquid Input", network: "liquid" },
					],
				},
				{
					id: 3,
					PrefabName: "StructureCableAnalysizer",
					ports: [
						{ port: "Data Input", network: "data" },
						{ port: "Power Input", network: "power" },
					],
				},
			],
			networks: [
				{ id: "data", type: "data" },
				{ id: "gas", type: "pipe" },
				{ id: "liquid", type: "liquid" },
				{ id: "power", type: "power" },
			],
		});

		for (const current of [builder, Builer.from(builder.toJson())]) {
			expect(current.Devices.get(1)!.ports.getNetwork("Pipe Input").id).toBe("gas");
			expect(current.Devices.get(2)!.ports.getNetwork("Pipe Liquid Input").id).toBe("liquid");
			expect(current.Devices.get(3)!.ports.getNetwork("Data Input").id).toBe("data");
			expect(current.Devices.get(3)!.ports.getNetwork("Power Input").id).toBe("power");
		}
	});

	test("converts sleep seconds to milliseconds exactly once", async () => {
		const builder = environment({
			chips: [{ id: 1, code: "sleep 1\nsleep 0.25\nyield" }],
			devices: [
				{
					id: 1,
					PrefabName: "StructureCircuitHousingCompact",
					chip: 1,
					ports: [{ port: "default", network: "data" }],
				},
			],
			networks: [{ id: "data", type: "data" }],
		});
		expect(await builder.init()).toBe(true);
		const delays: Array<number | undefined> = [];
		const timer = spyOn(globalThis, "setTimeout").mockImplementation(((callback: () => void, delay?: number) => {
			delays.push(delay);
			callback();
			return 0;
		}) as unknown as typeof setTimeout);

		try {
			const runner = builder.Runners.get(1)!;
			await runner.step();
			await runner.step();
			expect(delays).toEqual([1000, 250]);
		} finally {
			timer.mockRestore();
		}
	});
});
