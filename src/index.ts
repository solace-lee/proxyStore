import { useState, useEffect, useRef } from "react";

// type stateValue = string | number | object | Array<stateValue> | Function | boolean | null | undefined | Map<stateValue, stateValue> | Set<stateValue>
type stateValue = any;

type stateType = {
  value: stateValue;
  dependency?: Map<string, Function>;
  _value?: stateValue;
};


function useDependency(this: HooksProxyStore, selector: Function, customReact: any): [stateValue, Function] {
  const [a, setA] = (customReact?.useState ?? useState)(selector ? selector(this.state.value) : this.state.value);
  const selectorRef = (customReact?.useRef ?? useRef)(selector);

  selectorRef.current = selector;  // 每次 render 同步更新(无 hooks 规则问题)

  (customReact?.useEffect ?? useEffect)(() => {
    const name = `${new Date().getTime()}+${Math.random()}`;
    const recompute = (value: stateValue) =>
      selectorRef.current ? selectorRef.current(value) : value;

    this.dependency.set(name, (value: stateValue) => setA(recompute(value)));
    // 防止首次 mount 时 store.value 已被外部改过
    setA(recompute(this.state.value));

    return () => this.dependency.delete(name);
  }, [setA]);

  return [
    a,
    (value: stateValue) => {
      value = this.filterFunction ? this.filterFunction(value) : value;
      this.state.value = value;
    },
  ]
}

class HooksProxyStore {
  public dependency: Map<string, Function>;
  public state: stateType;
  public useDependency: Function = useDependency;
  public filterFunction: Function | null;
  constructor(initValue: stateValue, filterFunc: Function | null) {
    this.dependency = new Map();
    this.filterFunction = filterFunc;
    initValue = this.filterFunction ? this.filterFunction(initValue) : initValue;
    if (window.Proxy && typeof window.Proxy === "function") {
      this.state = new Proxy({ value: initValue }, this._handler(this));
    } else {
      this.state = {
        value: undefined,
        dependency: this.dependency,
        _value: undefined,
      };
      this._init(initValue);
    }
    return this;
  }

  private _init(initValue: stateValue) {
    Object.defineProperty(this.state, "value", {
      set: function (newValue: stateValue) {
        if (this._value !== newValue) {
          this._value = newValue;
        }
        this.dependency.forEach((func: Function) => {
          if (typeof func === "function") {
            func(newValue);
          }
        });
      },
      get: function () {
        return this._value;
      },
    });
    this.state.dependency = this.dependency;
    this.state.value = initValue;
  }

  private _handler(that: any) {
    return {
      set: function (target: any, key: string, value: stateValue) {
        if (target[key] !== value) {
          target[key] = value;
        }
        that.dependency.forEach((func: Function) => {
          if (typeof func === "function") {
            func(value);
          }
        });
        return true;
      },
    };
  }

  public clean(key?: string) {
    if (key) {
      this.dependency.delete(key);
    } else {
      this.dependency.clear();
    }
  }

  public setValue(value: stateValue) {
    // 修改值

    this.state.value = this.filterFunction ? this.filterFunction(value) : value;
  }

  public setFilter(func: Function | null) {
    const current = this.state.value;
    const next = func ? func(current) : current;
    this.filterFunction = func;
    if (next !== current) {
      this.state.value = next;
    }
  }

  public getValue(): stateValue {
    // 获取值
    return this.state.value;
  }
}

export default HooksProxyStore;
