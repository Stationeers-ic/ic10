/* Auto-generated. Do not edit. */
import { Housing, SocketDeviceConstructor } from "@/Core/Housing";
export class StructureAirConditioner extends Housing {
	constructor({ ...args }: Omit<SocketDeviceConstructor, "hash" | "pin_count">) {
		super({ ...args, pin_count: 2, hash: -2087593337 });
	}
}
