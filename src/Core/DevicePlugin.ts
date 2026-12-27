import type { Device } from "@/Core/Device";
import type { ItemEntity } from "@/Core/Device/DeviceSlots";
import type { ItemName } from "@/Defines/data";

export interface DevicePluginContext {
	device: Device;
	now: number;
	deltaMs: number;
	tick: number;
	createItem: (itemName: ItemName, amount?: number) => ItemEntity;
}

export interface DevicePlugin {
	tick: (context: DevicePluginContext) => void | Promise<void>;
	dispose?: () => void | Promise<void>;
}

export type DevicePluginFactory = () => DevicePlugin;
