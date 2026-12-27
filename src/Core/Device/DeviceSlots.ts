import type { Device } from "@/Core/Device";
import { DeviceScope, type DeviceScopeConstructor } from "@/Core/Device/DeviceScope";
import { LogicSlot, Reagents } from "@/Defines/data";
import type { SlotsType } from "@/Defines/devices";
import { BiMap } from "@/helpers";
import { ErrorSeverity, RuntimeIc10Error } from "@/Ic10/Errors/Errors";
import i18n from "@/Languages/lang";

export class ItemEntity {
	private _propertiesRaw: Map<number, number> = new Map();
	private _reagents: Map<number, number> = new Map();
	private _count: number = 0;

	constructor(
		public readonly hash: number,
		count: number = 1,
	) {
		this.count = count;
	}

	public get count(): number {
		return this._count;
	}

	public set count(value: number) {
		if (value >= 0) {
			this._count = value;
			this.setProp("Quantity", value);
		}
	}

	public setProp(prop: number | string, value: number): void {
		// Тройная проверка: распознаём по ключу, либо по значению
		let propCode: number | undefined;
		if (LogicSlot.hasKey(prop)) {
			const code = LogicSlot.getByKey(prop);
			if (typeof code === "number") propCode = code;
		} else if (LogicSlot.hasValue(prop)) {
			propCode = prop as number;
		}
		if (propCode !== undefined) {
			this._propertiesRaw.set(propCode, value);
			return;
		}
		throw "unknown_prop";
		// иначе игнорируем неизвестную пропертy (или можно выбросить исключение)
	}

	public getProp(prop: number | string): number {
		let propCode: number | undefined;
		if (LogicSlot.hasKey(prop)) {
			const code = LogicSlot.getByKey(prop);
			if (typeof code === "number") propCode = code;
		} else if (LogicSlot.hasValue(prop)) {
			propCode = prop as number;
		}
		if (propCode !== undefined) {
			return this._propertiesRaw.get(propCode) ?? 0;
		}
		return 0;
	}

	public setReagent(reagent: number | string, amount: number): void {
		let hash: number | undefined;
		if (Reagents.hasKey(reagent)) {
			hash = reagent as number;
		} else if (Reagents.hasValue(reagent)) {
			hash = Reagents.getByValue(reagent);
		}
		if (hash === undefined) throw new Error("unknown_reagent");
		if (!Number.isFinite(amount) || amount < 0) throw new Error("invalid_reagent_amount");
		if (amount === 0) {
			this._reagents.delete(hash);
		} else {
			this._reagents.set(hash, amount);
		}
	}

	public getReagent(reagent: number | string): number {
		if (Reagents.hasKey(reagent)) return this._reagents.get(reagent as number) ?? 0;
		if (Reagents.hasValue(reagent)) {
			const hash = Reagents.getByValue(reagent);
			return hash === undefined ? 0 : (this._reagents.get(hash) ?? 0);
		}
		return 0;
	}

	public getReagents(): Map<number, number> {
		return new Map(this._reagents);
	}
}

export class Slot extends DeviceScope {
	private ITEM: ItemEntity | null = null;
	private logicNameToCode = new BiMap<string, number>();

	constructor(
		device: Device,
		public slot: NonNullable<SlotsType>[number],
	) {
		super({ device });
		// Заполняем двунаправленный мэппинг только валидные коды
		slot.logic.forEach((l) => {
			if (LogicSlot.hasKey(l)) {
				const c = LogicSlot.getByKey(l);
				if (typeof c === "number") {
					this.logicNameToCode.set(l, c);
				}
			}
		});
	}

	public getProp(prop: number | string): number {
		if (this.ITEM === null) {
			return 0;
		}
		let propCode: number | undefined;
		// Ищем по ключу/значению в BiMap
		if (this.logicNameToCode.hasKey(prop as string)) {
			propCode = this.logicNameToCode.getByKey(prop as string);
		} else if (this.logicNameToCode.hasValue(prop as number)) {
			propCode = prop as number;
		}
		if (propCode !== undefined) {
			return this.ITEM.getProp(propCode);
		}
		return 0;
	}

	public setProp(prop: number | string, value: number): void {
		if (this.ITEM === null) {
			this.scope.errors.add(
				new RuntimeIc10Error({
					message: i18n.t("error.cannot_set_prop_empty_slot"),
					severity: ErrorSeverity.Strong,
				}),
			);
			return;
		}
		try {
			this.ITEM.setProp(prop, value);
			this.scope.errors.add(
				new RuntimeIc10Error({
					message: i18n.t("error.unknown_set_prop_result"),
					severity: ErrorSeverity.Weak,
				}),
			);
		} catch (e) {
			this.scope.errors.add(
				new RuntimeIc10Error({
					message: i18n.t("error.unknown_slot_prop"),
					severity: ErrorSeverity.Strong,
				}),
			);
		}
	}

	public moveItem(newSlot: Slot): void {
		if (this.ITEM !== null) {
			newSlot.putItem(this.ITEM);
			this.removeItem();
		}
	}

	public putItem(item: ItemEntity, force: boolean = false): void {
		if (this.ITEM !== null && !force) {
			throw new Error(i18n.t("error.slot_not_empty"));
		}
		this.ITEM = item;
	}

	public addItem(count: number = 1): void {
		if (this.ITEM === null) {
			throw new Error(i18n.t("error.cannot_add_item_empty_slot"));
		}
		this.ITEM.count += count;
	}

	public removeItem(count: number = -1): void {
		if (this.ITEM === null) {
			return;
		}
		if (count < 0) {
			// Удаляем всё содержание слота
			this.ITEM = null;
			return;
		}
		this.ITEM.count -= count;
		if (this.ITEM.count <= 0) {
			this.ITEM = null;
		}
	}

	public hasItem(): boolean {
		return this.ITEM !== null;
	}

	public getItem(): ItemEntity | null {
		return this.ITEM ?? null;
	}
}

export class DeviceSlots extends DeviceScope {
	private slots: Map<number, Slot> = new Map();

	constructor({ device }: DeviceScopeConstructor) {
		super({ device });
		device?.rawData?.slots?.forEach((slot) => {
			if (slot) {
				this.slots.set(slot.SlotIndex, new Slot(device, slot));
			}
		});
	}

	public hasSlot(slotIndex: number): boolean {
		return this.slots.has(slotIndex);
	}

	public getSlot(slotIndex: number): Slot | undefined {
		return this.slots.get(slotIndex);
	}

	[Symbol.iterator](): IterableIterator<[number, Slot]> {
		return this.slots[Symbol.iterator]();
	}
}
