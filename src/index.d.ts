declare type stateValue = any;
declare type stateType = {
    value: stateValue;
    dependency?: Map<string, Function>;
    _value?: stateValue;
};
declare class HooksProxyStore {
    dependency: Map<string, Function>;
    state: stateType;
    useDependency: Function;
    filterFunction: Function | null;
    constructor(initValue: stateValue, filterFunc: Function | null);
    private _init;
    private _handler;
    clean(key?: string): void;
    setValue(value: stateValue): void;
    setFilter(func: Function | null): void;
    getValue(): stateValue;
}
export default HooksProxyStore;
