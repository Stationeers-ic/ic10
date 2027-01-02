import { describe, expect, test } from "bun:test";

import { createRunner, runInstructionTest } from "@tests/helpers";

import { Devices } from "@/Defines/data";
import { StructureLogicSorter } from "@/Devices/StructureLogicSorter";
import { ValidateIc10Runner } from "@/Ic10/Ic10Runner";

describe("Пакетное чтение без совпадений и бесконечности", () => {
	test("lb/lbn без устройств возвращают значения по batchMode", async () => {
		const runner = createRunner([
			'lb r0 HASH("StructureConsole") Setting Average',
			'lb r1 HASH("StructureConsole") Setting Sum',
			'lb r2 HASH("StructureConsole") Setting Minimum',
			'lb r3 HASH("StructureConsole") Setting Maximum',
			'lb r4 HASH("StructureConsole") Setting Count',
			'lbn r5 HASH("StructureConsole") HASH("missing") Setting Average',
			'lbn r6 HASH("StructureConsole") HASH("missing") Setting Maximum',
		]);
		await runInstructionTest(runner, { code: "", expected: [] });

		const regs = runner.realContext.chip.registers;
		expect(regs.get(0)).toBeNaN();
		expect(regs.get(1)).toBe(0);
		expect(regs.get(2)).toBe(0);
		expect(regs.get(3)).toBe(-Infinity);
		expect(regs.get(4)).toBe(0);
		expect(regs.get(5)).toBeNaN();
		expect(regs.get(6)).toBe(-Infinity);
	});

	test("lbs/lbns без устройств возвращают значения по batchMode", async () => {
		const runner = createRunner([
			'lbs r0 HASH("StructureConsole") 0 Quantity Average',
			'lbs r1 HASH("StructureConsole") 0 Quantity Maximum',
			'lbns r2 HASH("StructureConsole") HASH("a1") 0 Quantity Maximum',
			'lbns r3 HASH("StructureConsole") HASH("a1") 0 Quantity Average',
		]);
		await runInstructionTest(runner, { code: "", expected: [] });

		const regs = runner.realContext.chip.registers;
		expect(regs.get(0)).toBeNaN();
		expect(regs.get(1)).toBe(-Infinity);
		expect(regs.get(2)).toBe(-Infinity);
		expect(regs.get(3)).toBeNaN();
	});

	test("константы ninf и pinf сохраняют знак бесконечности", async () => {
		const runner = createRunner(["move r0 ninf", "move r1 pinf", "slt r2 ninf r1", "bgt r1 ninf 6", "move r3 99"]);
		await runInstructionTest(runner, { code: "", expected: [] });

		const regs = runner.realContext.chip.registers;
		expect(regs.get(0)).toBe(-Infinity);
		expect(regs.get(1)).toBe(Infinity);
		expect(regs.get(2)).toBe(1);
		expect(regs.get(3)).toBe(0);
	});

	test("пример из issue #26 выходит через ra только при отсутствии сортера", async () => {
		const code = [
			"start:",
			"jal getId",
			"move r3 1",
			"end:",
			"j end",
			"getId:",
			'lbn r1 HASH("StructureLogicSorter") HASH("Sorter Corn") ReferenceId Maximum',
			"ble r1 ninf ra",
			"move r4 1",
			"jr ra",
		].join("\n");

		const missingRunner = createRunner(code);
		await runInstructionTest(missingRunner, { code: "", expected: [] });
		expect(missingRunner.realContext.getRegister(1)).toBe(-Infinity);
		expect(missingRunner.realContext.getRegister(3)).toBe(1);
		expect(missingRunner.realContext.getRegister(4)).toBe(0);

		const foundRunner = createRunner(code);
		const sorter = new StructureLogicSorter({ name: "Sorter Corn" });
		sorter.props?.forceWrite("ReferenceId", 10);
		foundRunner.realContext.network.apply(sorter);
		await foundRunner.run();
		foundRunner.switchContext("real");
		await foundRunner.run();
		expect(foundRunner.realContext.getRegister(1)).toBe(10);
		expect(foundRunner.realContext.getRegister(4)).toBe(1);
	});
});

describe("Хеш устройства для batch-инструкций", () => {
	test("хеш Logic Mirror и других устройств без статического списка логики считается валидным", async () => {
		expect(Devices.getByKey(2096189278)).toBe("StructureLogicMirror");
		expect(Devices.getByKey(-693235651)).toBe("StructureLogicTransmitter");

		const errors = await ValidateIc10Runner.validate(
			[
				"define DEV_LIQUID_ANLYZER 2096189278",
				"sb DEV_LIQUID_ANLYZER On 1",
				'lbn r0 HASH("StructureLogicMirror") HASH("mirror") On Average',
			].join("\n"),
		);
		expect(errors).toEqual([]);
	});

	test("неизвестный хеш устройства по-прежнему отклоняется", async () => {
		const errors = await ValidateIc10Runner.validate("sb 999999999 On 1");
		expect(errors.some((error) => error.message === "Invalid argument must be valid device Hash")).toBe(true);
	});
});
