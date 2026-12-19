import icMath from "@stationeers-ic/exact-ic10-math";

import { ArgumentCalculators } from "@/Ic10/Instruction/Helpers/ArgumentCalculators";
import {
	Instruction,
	type InstructionArgument,
	type InstructionTestData,
} from "@/Ic10/Instruction/Helpers/Instruction";
import i18n from "@/Languages/lang";

abstract class BinaryMathInstruction extends Instruction {
	override argumentList(): InstructionArgument[] {
		return [
			ArgumentCalculators.registerLink("result"),
			ArgumentCalculators.anyNumber("a"),
			ArgumentCalculators.anyNumber("b"),
		];
	}

	override run(): void {
		const r = this.getArgumentValue<number>("result");
		const a1 = this.getArgumentValue<number>("a");
		const a2 = this.getArgumentValue<number>("b");
		this.context.setRegister(r, this.operation(a1, a2));
	}

	public abstract operation(a: number, b: number): number;
}

abstract class UnaryMathInstruction extends Instruction {
	override argumentList(): InstructionArgument[] {
		return [ArgumentCalculators.registerLink("result"), ArgumentCalculators.anyNumber("value")];
	}

	override run(): void {
		const r = this.getArgumentValue<number>("result");
		const a = this.getArgumentValue<number>("value");
		this.context.setRegister(r, this.operation(a));
	}

	public abstract operation(a: number): number;
}

export class AddInstruction extends BinaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "add r2 5 5",
				expected: [{ type: "register", register: 2, value: 10 }],
			},
		];
	}

	public operation(a: number, b: number): number {
		return icMath.add(a, b);
	}
}

export class SubInstruction extends BinaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "sub r4 20 10",
				expected: [{ type: "register", register: 4, value: 10 }],
			},
		];
	}

	public operation(a: number, b: number): number {
		return icMath.sub(a, b);
	}
}

export class MulInstruction extends BinaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "mul r3 5 2",
				expected: [{ type: "register", register: 3, value: 10 }],
			},
		];
	}

	public operation(a: number, b: number): number {
		return icMath.mul(a, b);
	}
}

export class DivInstruction extends BinaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "div r5 20 2",
				expected: [{ type: "register", register: 5, value: 10 }],
			},
		];
	}

	public operation(a: number, b: number): number {
		return icMath.div(a, b);
	}
}

export class ModInstruction extends BinaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "mod r7 20 3",
				expected: [{ type: "register", register: 7, value: 2 }],
			},
		];
	}

	public operation(a: number, b: number): number {
		return icMath.mod(a, b);
	}
}

export class AbsInstruction extends UnaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "abs r6 -1",
				expected: [{ type: "register", register: 6, value: 1 }],
			},
		];
	}

	public operation(a: number): number {
		return icMath.abs(a);
	}
}

export class NotInstruction extends UnaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "not r1 5",
				expected: [{ type: "register", register: 1, value: ~5 }],
			},
		];
	}
	public operation(a: number): number {
		return icMath.not(a)!;
	}
}

export class SqrtInstruction extends UnaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "sqrt r1 9",
				expected: [{ type: "register", register: 1, value: 3 }],
			},
		];
	}

	public operation(a: number): number {
		return icMath.sqrt(a);
	}
}

export class RoundInstruction extends UnaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "round r2 2.7",
				expected: [{ type: "register", register: 2, value: 3 }],
			},
		];
	}

	public operation(a: number): number {
		return icMath.round(a);
	}
}

export class TruncInstruction extends UnaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "trunc r3 2.9",
				expected: [{ type: "register", register: 3, value: 2 }],
			},
		];
	}

	public operation(a: number): number {
		return icMath.trunc(a);
	}
}

export class CeilInstruction extends UnaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "ceil r4 2.1",
				expected: [{ type: "register", register: 4, value: 3 }],
			},
		];
	}

	public operation(a: number): number {
		return icMath.ceil(a);
	}
}

export class FloorInstruction extends UnaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "floor r5 2.9",
				expected: [{ type: "register", register: 5, value: 2 }],
			},
		];
	}

	public operation(a: number): number {
		return icMath.floor(a);
	}
}

export class MaxInstruction extends BinaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "max r6 5 10",
				expected: [{ type: "register", register: 6, value: 10 }],
			},
		];
	}

	public operation(a: number, b: number): number {
		return icMath.max(a, b);
	}
}

export class MinInstruction extends BinaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "min r7 5 10",
				expected: [{ type: "register", register: 7, value: 5 }],
			},
		];
	}

	public operation(a: number, b: number): number {
		return icMath.min(a, b);
	}
}

export class LogInstruction extends UnaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "log r8 1",
				expected: [{ type: "register", register: 8, value: 0 }],
			},
		];
	}

	public operation(a: number): number {
		return icMath.log(a);
	}
}

export class ExpInstruction extends UnaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "exp r9 1",
				expected: [{ type: "register", register: 9, value: Math.exp(1) }],
			},
		];
	}

	public operation(a: number): number {
		return icMath.exp(a);
	}
}

export class SinInstruction extends UnaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "sin r10 0",
				expected: [{ type: "register", register: 10, value: 0 }],
			},
		];
	}

	public operation(a: number): number {
		return icMath.sin(a);
	}
}

export class AsinInstruction extends UnaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "asin r11 0",
				expected: [{ type: "register", register: 11, value: 0 }],
			},
		];
	}

	public operation(a: number): number {
		return icMath.asin(a);
	}
}

export class TanInstruction extends UnaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "tan r12 0",
				expected: [{ type: "register", register: 12, value: 0 }],
			},
		];
	}

	public operation(a: number): number {
		return icMath.tan(a);
	}
}

export class AtanInstruction extends UnaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "atan r1 0",
				expected: [{ type: "register", register: 1, value: 0 }],
			},
		];
	}

	public operation(a: number): number {
		return icMath.atan(a);
	}
}

export class CosInstruction extends UnaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "cos r1 0",
				expected: [{ type: "register", register: 1, value: 1 }],
			},
		];
	}

	public operation(a: number): number {
		return icMath.cos(a);
	}
}

export class AcosInstruction extends UnaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "acos r1 1",
				expected: [{ type: "register", register: 1, value: 0 }],
			},
		];
	}

	public operation(a: number): number {
		return icMath.acos(a);
	}
}

export class Atan2Instruction extends BinaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "atan2 r1 0 1",
				expected: [{ type: "register", register: 1, value: 0 }],
			},
		];
	}

	public operation(a: number, b: number): number {
		return icMath.atan2(a, b);
	}
}

export class RandInstruction extends Instruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				title: "Random with linenumber Seed #1",
				code: "rand r0",
				expected: [{ type: "register", register: 0, value: 0.37171866529235553 }],
			},
			{
				title: "Random with custom seed #1",
				code: "rand r1 #seed:999;",
				expected: [{ type: "register", register: 1, value: 0.6291321449117419 }],
			},
			{
				title: "Random with custom seed #2",
				code: "rand r3 # any comment #seed:999;",
				expected: [{ type: "register", register: 3, value: 0.6291321449117419 }],
			},
		];
	}

	override argumentList(): InstructionArgument[] {
		return [ArgumentCalculators.registerLink()];
	}

	override run(): void {
		const r = this.getArgumentValue<number>(0);
		this.context.setRegister(r, this.line.randomGenerator.nextDouble());
	}
}

export class SllInstruction extends BinaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "sll r1 5 1",
				expected: [{ type: "register", register: 1, value: 10 }],
			},
			{
				code: "sll r2 1 3",
				expected: [{ type: "register", register: 2, value: 8 }],
			},
			{
				code: "sll r3 -1 1",
				expected: [{ type: "register", register: 3, value: -2 }],
			},
		];
	}

	public operation(a: number, b: number): number {
		const result = icMath.sll(a, b);
		if (result === null) {
			throw new Error(i18n.t("error.math_operation_failed", { operation: "SLL" }));
		}
		return result;
	}
}

export class SlaInstruction extends SllInstruction {}

export class SrlInstruction extends BinaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "srl r1 8 1",
				expected: [{ type: "register", register: 1, value: 4 }],
			},
			{
				code: "srl r2 15 2",
				expected: [{ type: "register", register: 2, value: 3 }],
			},
			{
				code: "srl r3 -1 1",
				expected: [{ type: "register", register: 3, value: 0x1fffffffffffff }],
			},
		];
	}

	public operation(a: number, b: number): number {
		const result = icMath.srl(a, b);
		if (result === null) {
			throw new Error(i18n.t("error.math_operation_failed", { operation: "SRL" }));
		}
		return result;
	}
}

export class SraInstruction extends BinaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "sra r1 8 1",
				expected: [{ type: "register", register: 1, value: 4 }],
			},
			{
				code: "sra r2 -8 1",
				expected: [{ type: "register", register: 2, value: -4 }],
			},
			{
				code: "sra r3 -1 1",
				expected: [{ type: "register", register: 3, value: -1 }],
			},
		];
	}

	public operation(a: number, b: number): number {
		const result = icMath.sra(a, b);
		if (result === null) {
			throw new Error(i18n.t("error.math_operation_failed", { operation: "SRA" }));
		}
		return result;
	}
}

export class AndInstruction extends BinaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "and r1 5 3",
				expected: [{ type: "register", register: 1, value: 1 }],
			},
			{
				code: "and r2 15 9",
				expected: [{ type: "register", register: 2, value: 9 }],
			},
		];
	}

	public operation(a: number, b: number): number {
		const result = icMath.and(a, b);
		if (result === null) {
			throw new Error(i18n.t("error.math_operation_failed", { operation: "AND" }));
		}
		return result;
	}
}

export class OrInstruction extends BinaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "or r1 5 3",
				expected: [{ type: "register", register: 1, value: 7 }],
			},
			{
				code: "or r2 8 1",
				expected: [{ type: "register", register: 2, value: 9 }],
			},
		];
	}

	public operation(a: number, b: number): number {
		const result = icMath.or(a, b);
		if (result === null) {
			throw new Error(i18n.t("error.math_operation_failed", { operation: "OR" }));
		}
		return result;
	}
}

export class XorInstruction extends BinaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "xor r1 5 3",
				expected: [{ type: "register", register: 1, value: 6 }],
			},
			{
				code: "xor r2 15 15",
				expected: [{ type: "register", register: 2, value: 0 }],
			},
		];
	}

	public operation(a: number, b: number): number {
		const result = icMath.xor(a, b);
		if (result === null) {
			throw new Error(i18n.t("error.math_operation_failed", { operation: "XOR" }));
		}
		return result;
	}
}

export class NorInstruction extends BinaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "nor r1 5 3",
				expected: [{ type: "register", register: 1, value: ~(5 | 3) }],
			},
			{
				code: "nor r2 0 0",
				expected: [{ type: "register", register: 2, value: -1 }],
			},
		];
	}

	public operation(a: number, b: number): number {
		const result = icMath.nor(a, b);
		if (result === null) {
			throw new Error(i18n.t("error.math_operation_failed", { operation: "NOR" }));
		}
		return result;
	}
}

export class PowInstruction extends BinaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "pow r1 2 3",
				expected: [{ type: "register", register: 1, value: 8 }],
			},
			{
				code: "pow r2 4 0.5",
				expected: [{ type: "register", register: 2, value: 2 }],
			},
			{
				code: "pow r3 5 -1",
				expected: [{ type: "register", register: 3, value: 0.2 }],
			},
		];
	}

	public operation(a: number, b: number): number {
		return icMath.pow(a, b);
	}
}

export class ExtInstruction extends Instruction {
	override argumentList(): InstructionArgument[] {
		return [
			ArgumentCalculators.registerLink("result"),
			ArgumentCalculators.anyNumber("source"),
			ArgumentCalculators.anyNumber("start"),
			ArgumentCalculators.anyNumber("length"),
		];
	}

	override run(): void {
		const r = this.getArgumentValue<number>("result");
		const source = this.getArgumentValue<number>("source");
		const start = this.getArgumentValue<number>("start");
		const length = this.getArgumentValue<number>("length");

		const result = icMath.ext(source, start, length)!;
		this.context.setRegister(r, result);
	}
}

export class InsInstruction extends Instruction {
	override argumentList(): InstructionArgument[] {
		return [
			ArgumentCalculators.registerLink("result"),
			ArgumentCalculators.anyNumber("payload"),
			ArgumentCalculators.anyNumber("start"),
			ArgumentCalculators.anyNumber("length"),
		];
	}

	override run(): void {
		const r = this.getArgumentValue<number>("result");
		const payload = this.getArgumentValue<number>("payload");
		const start = this.getArgumentValue<number>("start");
		const length = this.getArgumentValue<number>("length");

		const result = icMath.ins(r, payload, start, length)!;
		this.context.setRegister(r, result);
	}
}

export class ClampInstruction extends Instruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "clamp r1 5 0 10",
				expected: [{ type: "register", register: 1, value: 5 }],
			},
			{
				code: "clamp r2 -5 0 10",
				expected: [{ type: "register", register: 2, value: 0 }],
			},
			{
				code: "clamp r3 15 0 10",
				expected: [{ type: "register", register: 3, value: 10 }],
			},
			{
				code: "clamp r4 3 3 3",
				expected: [{ type: "register", register: 4, value: 3 }],
			},
			{
				code: "clamp r5 10 20 30",
				expected: [{ type: "register", register: 5, value: 20 }],
			},
			{
				code: "clamp r6 25 20 30",
				expected: [{ type: "register", register: 6, value: 25 }],
			},
			{
				code: "clamp r7 35 20 30",
				expected: [{ type: "register", register: 7, value: 30 }],
			},
		];
	}

	override argumentList(): InstructionArgument[] {
		return [
			ArgumentCalculators.registerLink("result"),
			ArgumentCalculators.anyNumber("a"),
			ArgumentCalculators.anyNumber("min"),
			ArgumentCalculators.anyNumber("max"),
		];
	}

	override run(): void {
		const r = this.getArgumentValue<number>("result");
		const a = this.getArgumentValue<number>("a");
		const min = this.getArgumentValue<number>("min");
		const max = this.getArgumentValue<number>("max");
		this.context.setRegister(r, Math.min(Math.max(a, min), max));
	}
}

export class RolInstruction extends BinaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "rol r1 1 1",
				expected: [{ type: "register", register: 1, value: 2 }],
			},
			{
				code: "rol r2 1 31",
				expected: [{ type: "register", register: 2, value: -2147483648 }],
			},
			{
				code: "rol r3 0 5",
				expected: [{ type: "register", register: 3, value: 0 }],
			},
		];
	}

	public operation(a: number, b: number): number {
		const shift = b & 31;
		const x = a | 0;
		return (x << shift) | (x >>> (32 - shift)) | 0;
	}
}

export class RorInstruction extends BinaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "ror r1 2 1",
				expected: [{ type: "register", register: 1, value: 1 }],
			},
			{
				code: "ror r2 -2147483648 1",
				expected: [{ type: "register", register: 2, value: 1073741824 }],
			},
			{
				code: "ror r3 0 5",
				expected: [{ type: "register", register: 3, value: 0 }],
			},
		];
	}

	public operation(a: number, b: number): number {
		const shift = b & 31;
		const x = a | 0;
		return (x >>> shift) | (x << (32 - shift)) | 0;
	}
}

export class SgnInstruction extends UnaryMathInstruction {
	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "sgn r1 5",
				expected: [{ type: "register", register: 1, value: 1 }],
			},
			{
				code: "sgn r2 -5",
				expected: [{ type: "register", register: 2, value: -1 }],
			},
			{
				code: "sgn r3 0",
				expected: [{ type: "register", register: 3, value: 0 }],
			},
		];
	}

	public operation(a: number): number {
		return a > 0 ? 1 : a < 0 ? -1 : 0;
	}
}

export class LerpInstruction extends Instruction {
	override argumentList(): InstructionArgument[] {
		return [
			ArgumentCalculators.registerLink("result"),
			ArgumentCalculators.anyNumber("start"),
			ArgumentCalculators.anyNumber("end"),
			ArgumentCalculators.anyNumber("ratio"),
		];
	}

	override run(): void {
		const r = this.getArgumentValue<number>("result");
		const start = this.getArgumentValue<number>("start");
		const end = this.getArgumentValue<number>("end");
		const ratio = this.getArgumentValue<number>("ratio");

		const result = icMath.lerp(start, end, ratio);

		this.context.setRegister(r, result);
	}

	static override tests(): InstructionTestData[] {
		if (typeof isProd !== "undefined" && isProd) {
			return [];
		}
		return [
			{
				code: "lerp r1 0 10 0.5",
				expected: [{ type: "register", register: 1, value: 5 }],
			},
			{
				code: "lerp r2 10 20 0.25",
				expected: [{ type: "register", register: 2, value: 12.5 }],
			},
			{
				code: "lerp r3 100 200 2.0",
				expected: [{ type: "register", register: 3, value: 200 }],
			},
			{
				code: "lerp r4 50 100 -1.0",
				expected: [{ type: "register", register: 4, value: 50 }],
			},
		];
	}
}
