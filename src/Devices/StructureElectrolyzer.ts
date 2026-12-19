/* Auto-generated. Do not edit. */
import { Housing, SocketDeviceConstructor } from "@/Core/Housing";
export class StructureElectrolyzer extends Housing {
	constructor({ ...args }: Omit<SocketDeviceConstructor, "hash" | "pin_count">) {
		super({ ...args, pin_count: 2, hash: -1668992663 });
	}
}
