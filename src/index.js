"use strict";
exports.__esModule = true;
var react_1 = require("react");
function useDependency(selector, customReact) {
    var _this = this;
    var _a, _b, _c;
    var _d = ((_a = customReact === null || customReact === void 0 ? void 0 : customReact.useState) !== null && _a !== void 0 ? _a : react_1.useState)(selector ? selector(this.state.value) : this.state.value), a = _d[0], setA = _d[1];
    var selectorRef = ((_b = customReact === null || customReact === void 0 ? void 0 : customReact.useRef) !== null && _b !== void 0 ? _b : react_1.useRef)(selector);
    selectorRef.current = selector; // 每次 render 同步更新(无 hooks 规则问题)
    ((_c = customReact === null || customReact === void 0 ? void 0 : customReact.useEffect) !== null && _c !== void 0 ? _c : react_1.useEffect)(function () {
        var name = new Date().getTime() + "+" + Math.random();
        var recompute = function (value) {
            return selectorRef.current ? selectorRef.current(value) : value;
        };
        _this.dependency.set(name, function (value) { return setA(recompute(value)); });
        // 防止首次 mount 时 store.value 已被外部改过
        setA(recompute(_this.state.value));
        return function () { return _this.dependency["delete"](name); };
    }, [setA]);
    return [
        a,
        function (value) {
            value = _this.filterFunction ? _this.filterFunction(value) : value;
            _this.state.value = value;
        },
    ];
}
var HooksProxyStore = /** @class */ (function () {
    function HooksProxyStore(initValue, filterFunc) {
        this.useDependency = useDependency;
        this.dependency = new Map();
        this.filterFunction = filterFunc;
        initValue = this.filterFunction ? this.filterFunction(initValue) : initValue;
        if (window.Proxy && typeof window.Proxy === "function") {
            this.state = new Proxy({ value: initValue }, this._handler(this));
        }
        else {
            this.state = {
                value: undefined,
                dependency: this.dependency,
                _value: undefined
            };
            this._init(initValue);
        }
        return this;
    }
    HooksProxyStore.prototype._init = function (initValue) {
        Object.defineProperty(this.state, "value", {
            set: function (newValue) {
                if (this._value !== newValue) {
                    this._value = newValue;
                }
                this.dependency.forEach(function (func) {
                    if (typeof func === "function") {
                        func(newValue);
                    }
                });
            },
            get: function () {
                return this._value;
            }
        });
        this.state.dependency = this.dependency;
        this.state.value = initValue;
    };
    HooksProxyStore.prototype._handler = function (that) {
        return {
            set: function (target, key, value) {
                if (target[key] !== value) {
                    target[key] = value;
                }
                that.dependency.forEach(function (func) {
                    if (typeof func === "function") {
                        func(value);
                    }
                });
                return true;
            }
        };
    };
    HooksProxyStore.prototype.clean = function (key) {
        if (key) {
            this.dependency["delete"](key);
        }
        else {
            this.dependency.clear();
        }
    };
    HooksProxyStore.prototype.setValue = function (value) {
        // 修改值
        this.state.value = this.filterFunction ? this.filterFunction(value) : value;
    };
    HooksProxyStore.prototype.setFilter = function (func) {
        var current = this.state.value;
        var next = func ? func(current) : current;
        this.filterFunction = func;
        if (next !== current) {
            this.state.value = next;
        }
    };
    HooksProxyStore.prototype.getValue = function () {
        // 获取值
        return this.state.value;
    };
    return HooksProxyStore;
}());
exports["default"] = HooksProxyStore;
