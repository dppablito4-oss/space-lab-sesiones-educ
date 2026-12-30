// \0rolldown/runtime.js
var o = Object.create, c = Object.defineProperty, g = Object.getOwnPropertyDescriptor, ie = Object.getOwnPropertyNames, i = Object.getPrototypeOf, a = Object.prototype.hasOwnProperty, e = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), s = (e, t, n, r) => {
	if (t && typeof t == "object" || typeof t == "function") for (let i of ie(t)) !a.call(e, i) && i !== n && (r = g(t, i), c(e, i, {
		get: r && r.get && !r.configurable ? r.get : () => t[i],
		enumerable: !r || r.enumerable
	}));
	return e;
}, t = (e, t, n) => (n = e == null ? {} : o(i(e)), s(t || !e || !e.__esModule || !a.call(e, "default") ? c(n, "default", {
	value: e,
	enumerable: !0
}) : n, e)), 
// node_modules/scheduler/cjs/scheduler.production.js
l = /* @__PURE__ */ e(((e) => {
	function t(e, t) {
		var n = e.length;
		for (e.push(t); 0 < n;) {
			var r = n - 1 >>> 1, a = e[r];
			if (0 < i(a, t)) e[r] = t, e[n] = a, n = r;
			else break;
		}
	}
	function n(e) {
		return e.length === 0 ? null : e[0];
	}
	function r(e) {
		if (e.length === 0) return null;
		var t = e[0], n = e.pop();
		if (n !== t) {
			e[0] = n;
			for (var r = 0, a = e.length, o = a >>> 1; r < o;) {
				var s = 2 * (r + 1) - 1, c = e[s], l = s + 1, u = e[l];
				if (0 > i(c, n)) l < a && 0 > i(u, c) ? (e[r] = u, e[l] = n, r = l) : (e[r] = c, e[s] = n, r = s);
				else if (l < a && 0 > i(u, n)) e[r] = u, e[l] = n, r = l;
				else break;
			}
		}
		return t;
	}
	function i(e, t) {
		var n = e.sortIndex - t.sortIndex;
		return n === 0 ? e.id - t.id : n;
	}
	if (e.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
		var a = performance;
		e.unstable_now = function() {
			return a.now();
		};
	} else {
		var o = Date, s = o.now();
		e.unstable_now = function() {
			return o.now() - s;
		};
	}
	var c = [], l = [], u = 1, d = null, f = 3, p = !1, m = !1, h = !1, g = !1, _ = typeof setTimeout == "function" ? setTimeout : null, v = typeof clearTimeout == "function" ? clearTimeout : null, y = typeof setImmediate < "u" ? setImmediate : null;
	function b(e) {
		for (var i = n(l); i !== null;) {
			if (i.callback === null) r(l);
			else if (i.startTime <= e) r(l), i.sortIndex = i.expirationTime, t(c, i);
			else break;
			i = n(l);
		}
	}
	function ee(e) {
		if (h = !1, b(e), !m) {
			if (n(c) !== null) m = !0, te || (te = !0, ie());
			else {
				var t = n(l);
				t !== null && w(ee, t.startTime - e);
			}
		}
	}
	var te = !1, x = -1, S = 5, ne = -1;
	function C() {
		return g ? !0 : !(e.unstable_now() - ne < S);
	}
	function re() {
		if (g = !1, te) {
			var t = e.unstable_now();
			ne = t;
			var i = !0;
			try {
				e: {
					m = !1, h && (h = !1, v(x), x = -1), p = !0;
					var a = f;
					try {
						t: {
							for (b(t), d = n(c); d !== null && !(d.expirationTime > t && C());) {
								var o = d.callback;
								if (typeof o == "function") {
									d.callback = null, f = d.priorityLevel;
									var s = o(d.expirationTime <= t);
									if (t = e.unstable_now(), typeof s == "function") {
										d.callback = s, b(t), i = !0;
										break t;
									}
									d === n(c) && r(c), b(t);
								} else r(c);
								d = n(c);
							}
							if (d !== null) i = !0;
							else {
								var u = n(l);
								u !== null && w(ee, u.startTime - t), i = !1;
							}
						}
						break e;
					} finally {
						d = null, f = a, p = !1;
					}
					i = void 0;
				}
			} finally {
				i ? ie() : te = !1;
			}
		}
	}
	var ie;
	if (typeof y == "function") ie = function() {
		y(re);
	};
	else if (typeof MessageChannel < "u") {
		var ae = new MessageChannel(), oe = ae.port2;
		ae.port1.onmessage = re, ie = function() {
			oe.postMessage(null);
		};
	} else ie = function() {
		_(re, 0);
	};
	function w(t, n) {
		x = _(function() {
			t(e.unstable_now());
		}, n);
	}
	e.unstable_IdlePriority = 5, e.unstable_ImmediatePriority = 1, e.unstable_LowPriority = 4, e.unstable_NormalPriority = 3, e.unstable_Profiling = null, e.unstable_UserBlockingPriority = 2, e.unstable_cancelCallback = function(e) {
		e.callback = null;
	}, e.unstable_forceFrameRate = function(e) {
		0 > e || 125 < e ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : S = 0 < e ? Math.floor(1e3 / e) : 5;
	}, e.unstable_getCurrentPriorityLevel = function() {
		return f;
	}, e.unstable_next = function(e) {
		switch (f) {
			case 1:
			case 2:
			case 3:
				var t = 3;
				break;
			default: t = f;
		}
		var n = f;
		f = t;
		try {
			return e();
		} finally {
			f = n;
		}
	}, e.unstable_requestPaint = function() {
		g = !0;
	}, e.unstable_runWithPriority = function(e, t) {
		switch (e) {
			case 1:
			case 2:
			case 3:
			case 4:
			case 5: break;
			default: e = 3;
		}
		var n = f;
		f = e;
		try {
			return t();
		} finally {
			f = n;
		}
	}, e.unstable_scheduleCallback = function(r, i, a) {
		var o = e.unstable_now();
		switch (typeof a == "object" && a ? (a = a.delay, a = typeof a == "number" && 0 < a ? o + a : o) : a = o, r) {
			case 1:
				var s = -1;
				break;
			case 2:
				s = 250;
				break;
			case 5:
				s = 0x3fffffff;
				break;
			case 4:
				s = 1e4;
				break;
			default: s = 5e3;
		}
		return s = a + s, r = {
			id: u++,
			callback: i,
			priorityLevel: r,
			startTime: a,
			expirationTime: s,
			sortIndex: -1
		}, a > o ? (r.sortIndex = a, t(l, r), n(c) === null && r === n(l) && (h ? (v(x), x = -1) : h = !0, w(ee, a - o))) : (r.sortIndex = s, t(c, r), m || p || (m = !0, te || (te = !0, ie()))), r;
	}, e.unstable_shouldYield = C, e.unstable_wrapCallback = function(e) {
		var t = f;
		return function() {
			var n = f;
			f = t;
			try {
				return e.apply(this, arguments);
			} finally {
				f = n;
			}
		};
	};
})), 
// node_modules/scheduler/index.js
u = /* @__PURE__ */ e(((e, t) => {
	t.exports = l();
})), 
// node_modules/react/cjs/react.production.js
d = /* @__PURE__ */ e(((e) => {
	var t = Symbol.for("react.transitional.element"), n = Symbol.for("react.portal"), r = Symbol.for("react.fragment"), i = Symbol.for("react.strict_mode"), a = Symbol.for("react.profiler"), o = Symbol.for("react.consumer"), s = Symbol.for("react.context"), c = Symbol.for("react.forward_ref"), l = Symbol.for("react.suspense"), u = Symbol.for("react.memo"), d = Symbol.for("react.lazy"), f = Symbol.for("react.activity"), p = Symbol.for("react.view_transition"), m = Symbol.iterator, h = {
		isMounted: function() {
			return !1;
		},
		enqueueForceUpdate: function() {},
		enqueueReplaceState: function() {},
		enqueueSetState: function() {}
	}, g = Object.assign, _ = {};
	function v(e, t, n) {
		this.props = e, this.context = t, this.refs = _, this.updater = n || h;
	}
	function y() {}
	v.prototype.isReactComponent = {}, v.prototype.setState = function(e, t) {
		if (typeof e != "object" && typeof e != "function" && e != null) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
		this.updater.enqueueSetState(this, e, t, "setState");
	}, v.prototype.forceUpdate = function(e) {
		this.updater.enqueueForceUpdate(this, e, "forceUpdate");
	}, y.prototype = v.prototype;
	function b(e, t, n) {
		this.props = e, this.context = t, this.refs = _, this.updater = n || h;
	}
	var ee = b.prototype = new y();
	ee.constructor = b, g(ee, v.prototype), ee.isPureReactComponent = !0;
	var te = Array.isArray;
	function x() {}
	var S = {
		H: null,
		A: null,
		T: null,
		S: null
	}, ne = Object.prototype.hasOwnProperty;
	function C(e, n, r) {
		var i = r.ref;
		return {
			$$typeof: t,
			type: e,
			key: n,
			ref: i === void 0 ? null : i,
			props: r
		};
	}
	function re(e) {
		return typeof e == "object" && !!e && e.$$typeof === t;
	}
	var ie = /\/+/g;
	function ae(e, t) {
		return typeof e == "object" && e && e.key != null ? function(e) {
			var t = {
				"=": "=0",
				":": "=2"
			};
			return "$" + e.replace(/[=:]/g, function(e) {
				return t[e];
			});
		}("" + e.key) : t.toString(36);
	}
	function oe(e, r, i, a, o) {
		var s = typeof e;
		(s === "undefined" || s === "boolean") && (e = null);
		var c = !1;
		if (e === null) c = !0;
		else switch (s) {
			case "bigint":
			case "string":
			case "number":
				c = !0;
				break;
			case "object": switch (e.$$typeof) {
				case t:
				case n:
					c = !0;
					break;
				case d: return c = e._init, oe(c(e._payload), r, i, a, o);
			}
		}
		if (c) return o = o(e), c = a === "" ? "." + ae(e, 0) : a, te(o) ? (i = "", c != null && (i = c.replace(ie, "$&/") + "/"), oe(o, r, i, "", function(e) {
			return e;
		})) : o != null && (re(o) && (o = function(e, t) {
			return C(e.type, t, e.props);
		}(o, i + (o.key == null || e && e.key === o.key ? "" : ("" + o.key).replace(ie, "$&/") + "/") + c)), r.push(o)), 1;
		c = 0;
		var l = a === "" ? "." : a + ":";
		if (te(e)) for (var u = 0; u < e.length; u++) a = e[u], s = l + ae(a, u), c += oe(a, r, i, s, o);
		else if (typeof (u = function(e) {
			return typeof e != "object" || !e ? null : typeof (e = m && e[m] || e["@@iterator"]) == "function" ? e : null;
		}(e)) == "function") for (e = u.call(e), u = 0; !(a = e.next()).done;) a = a.value, s = l + ae(a, u++), c += oe(a, r, i, s, o);
		else if (s === "object") {
			if (typeof e.then == "function") return oe(function(e) {
				switch (e.status) {
					case "fulfilled": return e.value;
					case "rejected": throw e.reason;
					default: switch (typeof e.status == "string" ? e.then(x, x) : (e.status = "pending", e.then(function(t) {
						e.status === "pending" && (e.status = "fulfilled", e.value = t);
					}, function(t) {
						e.status === "pending" && (e.status = "rejected", e.reason = t);
					})), e.status) {
						case "fulfilled": return e.value;
						case "rejected": throw e.reason;
					}
				}
				throw e;
			}(e), r, i, a, o);
			throw r = String(e), Error("Objects are not valid as a React child (found: " + (r === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : r) + "). If you meant to render a collection of children, use an array instead.");
		}
		return c;
	}
	function w(e, t, n) {
		if (e == null) return e;
		var r = [], i = 0;
		return oe(e, r, "", "", function(e) {
			return t.call(n, e, i++);
		}), r;
	}
	function se(e) {
		if (e._status === -1) {
			var t = (0, e._result)();
			t.then(function(n) {
				(e._status === 0 || e._status === -1) && (e._status = 1, e._result = n, t.status === void 0 && (t.status = "fulfilled", t.value = n));
			}, function(n) {
				(e._status === 0 || e._status === -1) && (e._status = 2, e._result = n, t.status === void 0 && (t.status = "rejected", t.reason = n));
			}), e._status === -1 && (e._status = 0, e._result = t);
		}
		if (e._status === 1) return e._result.default;
		throw e._result;
	}
	var T = typeof reportError == "function" ? reportError : function(e) {
		if (typeof window == "object" && typeof window.ErrorEvent == "function") {
			var t = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: typeof e == "object" && e && typeof e.message == "string" ? String(e.message) : String(e),
				error: e
			});
			if (!window.dispatchEvent(t)) return;
		} else if (typeof process == "object" && typeof process.emit == "function") {
			process.emit("uncaughtException", e);
			return;
		}
		console.error(e);
	};
	function ce(e) {
		var t = S.T, n = {};
		n.types = t === null ? null : t.types, S.T = n;
		try {
			var r = e(), i = S.S;
			i !== null && i(n, r), typeof r == "object" && r && typeof r.then == "function" && r.then(x, T);
		} catch (e) {
			T(e);
		} finally {
			t !== null && n.types !== null && (t.types = n.types), S.T = t;
		}
	}
	function le(e) {
		var t = S.T;
		if (t !== null) {
			var n = t.types;
			n === null ? t.types = [e] : n.indexOf(e) === -1 && n.push(e);
		} else ce(le.bind(null, e));
	}
	var ue = {
		map: w,
		forEach: function(e, t, n) {
			w(e, function() {
				t.apply(this, arguments);
			}, n);
		},
		count: function(e) {
			var t = 0;
			return w(e, function() {
				t++;
			}), t;
		},
		toArray: function(e) {
			return w(e, function(e) {
				return e;
			}) || [];
		},
		only: function(e) {
			if (!re(e)) throw Error("React.Children.only expected to receive a single React element child.");
			return e;
		}
	};
	e.Activity = f, e.Children = ue, e.Component = v, e.Fragment = r, e.Profiler = a, e.PureComponent = b, e.StrictMode = i, e.Suspense = l, e.ViewTransition = p, e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = S, e.__COMPILER_RUNTIME = {
		__proto__: null,
		c: function(e) {
			return S.H.useMemoCache(e);
		}
	}, e.addTransitionType = le, e.cache = function(e) {
		return function() {
			return e.apply(null, arguments);
		};
	}, e.cacheSignal = function() {
		return null;
	}, e.cloneElement = function(e, t, n) {
		if (e == null) throw Error("The argument must be a React element, but you passed " + e + ".");
		var r = g({}, e.props), i = e.key;
		if (t != null) for (a in t.key !== void 0 && (i = "" + t.key), t) !ne.call(t, a) || a === "key" || a === "__self" || a === "__source" || a === "ref" && t.ref === void 0 || (r[a] = t[a]);
		var a = arguments.length - 2;
		if (a === 1) r.children = n;
		else if (1 < a) {
			for (var o = Array(a), s = 0; s < a; s++) o[s] = arguments[s + 2];
			r.children = o;
		}
		return C(e.type, i, r);
	}, e.createContext = function(e) {
		return e = {
			$$typeof: s,
			_currentValue: e,
			_currentValue2: e,
			_threadCount: 0,
			Provider: null,
			Consumer: null
		}, e.Provider = e, e.Consumer = {
			$$typeof: o,
			_context: e
		}, e;
	}, e.createElement = function(e, t, n) {
		var r, i = {}, a = null;
		if (t != null) for (r in t.key !== void 0 && (a = "" + t.key), t) ne.call(t, r) && r !== "key" && r !== "__self" && r !== "__source" && (i[r] = t[r]);
		var o = arguments.length - 2;
		if (o === 1) i.children = n;
		else if (1 < o) {
			for (var s = Array(o), c = 0; c < o; c++) s[c] = arguments[c + 2];
			i.children = s;
		}
		if (e && e.defaultProps) for (r in o = e.defaultProps) i[r] === void 0 && (i[r] = o[r]);
		return C(e, a, i);
	}, e.createRef = function() {
		return { current: null };
	}, e.forwardRef = function(e) {
		return {
			$$typeof: c,
			render: e
		};
	}, e.isValidElement = re, e.lazy = function(e) {
		return {
			$$typeof: d,
			_payload: {
				_status: -1,
				_result: e
			},
			_init: se
		};
	}, e.memo = function(e, t) {
		return {
			$$typeof: u,
			type: e,
			compare: t === void 0 ? null : t
		};
	}, e.startTransition = ce, e.unstable_useCacheRefresh = function() {
		return S.H.useCacheRefresh();
	}, e.use = function(e) {
		return S.H.use(e);
	}, e.useActionState = function(e, t, n) {
		return S.H.useActionState(e, t, n);
	}, e.useCallback = function(e, t) {
		return S.H.useCallback(e, t);
	}, e.useContext = function(e) {
		return S.H.useContext(e);
	}, e.useDebugValue = function() {}, e.useDeferredValue = function(e, t) {
		return S.H.useDeferredValue(e, t);
	}, e.useEffect = function(e, t) {
		return S.H.useEffect(e, t);
	}, e.useEffectEvent = function(e) {
		return S.H.useEffectEvent(e);
	}, e.useId = function() {
		return S.H.useId();
	}, e.useImperativeHandle = function(e, t, n) {
		return S.H.useImperativeHandle(e, t, n);
	}, e.useInsertionEffect = function(e, t) {
		return S.H.useInsertionEffect(e, t);
	}, e.useLayoutEffect = function(e, t) {
		return S.H.useLayoutEffect(e, t);
	}, e.useMemo = function(e, t) {
		return S.H.useMemo(e, t);
	}, e.useOptimistic = function(e, t) {
		return S.H.useOptimistic(e, t);
	}, e.useReducer = function(e, t, n) {
		return S.H.useReducer(e, t, n);
	}, e.useRef = function(e) {
		return S.H.useRef(e);
	}, e.useState = function(e) {
		return S.H.useState(e);
	}, e.useSyncExternalStore = function(e, t, n) {
		return S.H.useSyncExternalStore(e, t, n);
	}, e.useTransition = function() {
		return S.H.useTransition();
	}, e.version = "19.3.1";
})), 
// node_modules/react/index.js
f = /* @__PURE__ */ e(((e, t) => {
	t.exports = d();
})), 
// node_modules/react-dom/cjs/react-dom.production.js
p = /* @__PURE__ */ e(((e) => {
	var t = f();
	function n(e) {
		var t = "https://react.dev/errors/" + e;
		if (1 < arguments.length) {
			t += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var n = 2; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
		}
		return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function r() {}
	var i = {
		d: {
			f: r,
			r: function() {
				throw Error(n(522));
			},
			D: r,
			C: r,
			L: r,
			m: r,
			X: r,
			S: r,
			M: r
		},
		p: 0,
		findDOMNode: null
	}, a = Symbol.for("react.portal"), o = Symbol.for("react.recoverable"), s = Symbol.for("react.optimistic_key"), c = t.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
	function l(e, t) {
		if (e === "font") return "";
		if (typeof t == "string") return t === "use-credentials" ? t : "";
	}
	e.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = i, e.browser = function(e) {
		return {
			$$typeof: o,
			_reason: e
		};
	}, e.createPortal = function(e, t) {
		var r = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
		if (!t || t.nodeType !== 1 && t.nodeType !== 9 && t.nodeType !== 11) throw Error(n(299));
		return function(e, t, n) {
			var r = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
			return {
				$$typeof: a,
				key: r == null ? null : r === s ? s : "" + r,
				children: e,
				containerInfo: t,
				implementation: n
			};
		}(e, t, null, r);
	}, e.flushSync = function(e) {
		var t = c.T, n = i.p;
		try {
			if (c.T = null, i.p = 2, e) return e();
		} finally {
			c.T = t, i.p = n, i.d.f();
		}
	}, e.preconnect = function(e, t) {
		typeof e == "string" && (t ? (t = t.crossOrigin, t = typeof t == "string" ? t === "use-credentials" ? t : "" : void 0) : t = null, i.d.C(e, t));
	}, e.prefetchDNS = function(e) {
		typeof e == "string" && i.d.D(e);
	}, e.preinit = function(e, t) {
		if (typeof e == "string" && t && typeof t.as == "string") {
			var n = t.as, r = l(n, t.crossOrigin), a = typeof t.integrity == "string" ? t.integrity : void 0, o = typeof t.fetchPriority == "string" ? t.fetchPriority : void 0;
			n === "style" ? i.d.S(e, typeof t.precedence == "string" ? t.precedence : void 0, {
				crossOrigin: r,
				integrity: a,
				fetchPriority: o
			}) : n === "script" && i.d.X(e, {
				crossOrigin: r,
				integrity: a,
				fetchPriority: o,
				nonce: typeof t.nonce == "string" ? t.nonce : void 0
			});
		}
	}, e.preinitModule = function(e, t) {
		if (typeof e == "string") {
			if (typeof t == "object" && t) {
				if (t.as == null || t.as === "script") {
					var n = l(t.as, t.crossOrigin);
					i.d.M(e, {
						crossOrigin: n,
						integrity: typeof t.integrity == "string" ? t.integrity : void 0,
						nonce: typeof t.nonce == "string" ? t.nonce : void 0,
						fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0
					});
				}
			} else t ?? i.d.M(e);
		}
	}, e.preload = function(e, t) {
		if (typeof e == "string" && typeof t == "object" && t && typeof t.as == "string") {
			var n = t.as, r = l(n, t.crossOrigin);
			i.d.L(e, n, {
				crossOrigin: r,
				integrity: typeof t.integrity == "string" ? t.integrity : void 0,
				nonce: typeof t.nonce == "string" ? t.nonce : void 0,
				type: typeof t.type == "string" ? t.type : void 0,
				fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0,
				referrerPolicy: typeof t.referrerPolicy == "string" ? t.referrerPolicy : void 0,
				imageSrcSet: typeof t.imageSrcSet == "string" ? t.imageSrcSet : void 0,
				imageSizes: typeof t.imageSizes == "string" ? t.imageSizes : void 0,
				media: typeof t.media == "string" ? t.media : void 0
			});
		}
	}, e.preloadModule = function(e, t) {
		if (typeof e == "string") {
			if (t) {
				var n = l(t.as, t.crossOrigin);
				i.d.m(e, {
					as: typeof t.as == "string" && t.as !== "script" ? t.as : void 0,
					crossOrigin: n,
					integrity: typeof t.integrity == "string" ? t.integrity : void 0,
					nonce: typeof t.nonce == "string" ? t.nonce : void 0,
					fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0
				});
			} else i.d.m(e);
		}
	}, e.requestFormReset = function(e) {
		i.d.r(e);
	}, e.unstable_batchedUpdates = function(e, t) {
		return e(t);
	}, e.useFormState = function(e, t, n) {
		return c.H.useFormState(e, t, n);
	}, e.useFormStatus = function() {
		return c.H.useHostTransitionStatus();
	}, e.version = "19.3.1";
})), 
// node_modules/react-dom/index.js
m = /* @__PURE__ */ e(((e, t) => {
	function n() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE == "function") try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
		} catch (e) {
			console.error(e);
		}
	}
	n(), t.exports = p();
})), 
// node_modules/react-dom/cjs/react-dom-client.production.js
h = /* @__PURE__ */ e(((e) => {
	var t = u(), n = f(), r = m();
	function i(e) {
		var t = "https://react.dev/errors/" + e;
		if (1 < arguments.length) {
			t += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var n = 2; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
		}
		return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function a(e) {
		return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
	}
	function o(e) {
		for (var t = e, n = t; n && !n.alternate;) (t = n).flags & 4098 && (e = t.return), n = t.return;
		for (; t.return;) t = t.return;
		return t.tag === 3 ? e : null;
	}
	function s(e) {
		if (e.tag === 13) {
			var t = e.memoizedState;
			if (t === null && (e = e.alternate) !== null && (t = e.memoizedState), t !== null) return t.dehydrated;
		}
		return null;
	}
	function c(e) {
		if (e.tag === 31) {
			var t = e.memoizedState;
			if (t === null && (e = e.alternate) !== null && (t = e.memoizedState), t !== null) return t.dehydrated;
		}
		return null;
	}
	function l(e) {
		if (o(e) !== e) throw Error(i(188));
	}
	function d(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e;
		for (e = e.child; e !== null;) {
			if ((t = d(e)) !== null) return t;
			e = e.sibling;
		}
		return null;
	}
	function p(e, t, n, r, i, a) {
		for (; e !== null;) {
			if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && n(e, r, i, a) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && p(e.child, t, n, r, i, a)) return !0;
			e = e.sibling;
		}
		return !1;
	}
	function h(e) {
		for (e = e.return; e !== null;) {
			if (e.tag === 3 || e.tag === 5 || e.tag === 27) return e;
			e = e.return;
		}
		return null;
	}
	function g(e) {
		var t = !1;
		for (e = e.return; e !== null && (e.tag === 4 && (t = !0), e.tag !== 3 && e.tag !== 5 && e.tag !== 27);) e = e.return;
		return t;
	}
	function _(e) {
		var t = [null, null], n = h(e);
		return n === null || v(t, e, n.child, { foundSelf: !1 }), t;
	}
	function v(e, t, n, r) {
		for (; n !== null;) {
			if (n === t) r.foundSelf = !0;
			else if (n.tag === 5 || n.tag === 27 || n.tag === 6) {
				if (r.foundSelf) return e[1] = n, !0;
				e[0] = n;
			} else if ((n.tag !== 22 || n.memoizedState === null) && v(e, t, n.child, r)) return !0;
			n = n.sibling;
		}
		return !1;
	}
	function y(e) {
		switch (e.tag) {
			case 5:
			case 27:
			case 6: return e.stateNode;
			case 3: return e.stateNode.containerInfo;
			default: throw Error(i(559));
		}
	}
	var b = null, ee = null;
	function te(e, t, n) {
		return e === n || e === t && (b = e, !0);
	}
	function x(e, t, n) {
		return e === n ? (ee = e, !1) : e === t && (ee !== null && (b = e), !0);
	}
	function S(e) {
		if (e === null) return null;
		do
			e = e === null ? null : e.return;
		while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
		return e || null;
	}
	function ne(e, t, n) {
		for (var r = 0, i = e; i; i = n(i)) r++;
		i = 0;
		for (var a = t; a; a = n(a)) i++;
		for (; 0 < r - i;) e = n(e), r--;
		for (; 0 < i - r;) t = n(t), i--;
		for (; r--;) {
			if (e === t || t !== null && e === t.alternate) return e;
			e = n(e), t = n(t);
		}
		return null;
	}
	var C = Object.assign, re = Symbol.for("react.element"), ie = Symbol.for("react.transitional.element"), ae = Symbol.for("react.portal"), oe = Symbol.for("react.fragment"), w = Symbol.for("react.strict_mode"), se = Symbol.for("react.profiler"), T = Symbol.for("react.consumer"), ce = Symbol.for("react.context"), le = Symbol.for("react.forward_ref"), ue = Symbol.for("react.suspense"), de = Symbol.for("react.suspense_list"), fe = Symbol.for("react.memo"), pe = Symbol.for("react.lazy"), me = Symbol.for("react.activity"), he = Symbol.for("react.legacy_hidden"), ge = Symbol.for("react.memo_cache_sentinel"), _e = Symbol.for("react.view_transition"), ve = Symbol.for("react.recoverable"), ye = Symbol.iterator;
	function be(e) {
		return typeof e != "object" || !e ? null : typeof (e = ye && e[ye] || e["@@iterator"]) == "function" ? e : null;
	}
	var xe = Symbol.for("react.client.reference");
	function Se(e) {
		if (e == null) return null;
		if (typeof e == "function") return e.$$typeof === xe ? null : e.displayName || e.name || null;
		if (typeof e == "string") return e;
		switch (e) {
			case oe: return "Fragment";
			case se: return "Profiler";
			case w: return "StrictMode";
			case ue: return "Suspense";
			case de: return "SuspenseList";
			case me: return "Activity";
			case _e: return "ViewTransition";
		}
		if (typeof e == "object") switch (e.$$typeof) {
			case ae: return "Portal";
			case ce: return e.displayName || "Context";
			case T: return (e._context.displayName || "Context") + ".Consumer";
			case le:
				var t = e.render;
				return e = e.displayName, e ||= (e = t.displayName || t.name || "") === "" ? "ForwardRef" : "ForwardRef(" + e + ")";
			case fe: return (t = e.displayName || null) === null ? Se(e.type) || "Memo" : t;
			case pe:
				t = e._payload, e = e._init;
				try {
					return Se(e(t));
				} catch {}
		}
		return null;
	}
	var Ce = Array.isArray, E = n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, D = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, we = {
		pending: !1,
		data: null,
		method: null,
		action: null
	}, Te = [], Ee = -1;
	function et(e) {
		return { current: e };
	}
	function tt(e) {
		0 > Ee || (e.current = Te[Ee], Te[Ee] = null, Ee--);
	}
	function O(e, t) {
		Ee++, Te[Ee] = e.current, e.current = t;
	}
	var nt = et(null), rt = et(null), it = et(null), at = et(null);
	function ot(e, t) {
		switch (O(it, t), O(rt, e), O(nt, null), t.nodeType) {
			case 9:
			case 11:
				e = (e = t.documentElement) && (e = e.namespaceURI) ? _6(e) : 0;
				break;
			default: if (e = t.tagName, t = t.namespaceURI) t = _6(t), e = v6(t, e);
			else switch (e) {
				case "svg":
					e = 1;
					break;
				case "math":
					e = 2;
					break;
				default: e = 0;
			}
		}
		tt(nt), O(nt, e);
	}
	function st() {
		tt(nt), tt(rt), tt(it);
	}
	function ct(e) {
		var t = e.memoizedState;
		t !== null && (wx._currentValue = t.memoizedState, O(at, e)), t = nt.current;
		var n = v6(t, e.type);
		t !== n && (O(rt, e), O(nt, n));
	}
	function lt(e) {
		rt.current === e && (tt(nt), tt(rt)), at.current === e && (tt(at), wx._currentValue = we);
	}
	var ut, dt;
	function ft(e) {
		if (ut === void 0) try {
			throw Error();
		} catch (e) {
			var t = e.stack.trim().match(/\n( *(at )?)/);
			ut = t && t[1] || "", dt = -1 < e.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < e.stack.indexOf("@") ? "@unknown:0:0" : "";
		}
		return "\n" + ut + e + dt;
	}
	var pt = !1;
	function mt(e, t) {
		if (!e || pt) return "";
		pt = !0;
		var n = Error.prepareStackTrace;
		Error.prepareStackTrace = void 0;
		try {
			var r = { DetermineComponentFrameRoot: function() {
				try {
					if (t) {
						var n = function() {
							throw Error();
						};
						if (Object.defineProperty(n.prototype, "props", { set: function() {
							throw Error();
						} }), typeof Reflect == "object" && Reflect.construct) {
							try {
								Reflect.construct(n, []);
							} catch (e) {
								var r = e;
							}
							Reflect.construct(e, [], n);
						} else {
							try {
								n.call();
							} catch (e) {
								r = e;
							}
							n = !1;
							try {
								var i = Object.getOwnPropertyDescriptor(e.prototype, "props");
								Object.defineProperty(e.prototype, "props", {
									configurable: !0,
									set: function() {
										throw Error();
									}
								}), n = !0, new e();
							} finally {
								n && (i === void 0 ? delete e.prototype.props : Object.defineProperty(e.prototype, "props", i));
							}
						}
					} else {
						try {
							throw Error();
						} catch (e) {
							r = e;
						}
						(n = e()) && typeof n.catch == "function" && n.catch(function() {});
					}
				} catch (e) {
					if (e && r && typeof e.stack == "string") return [e.stack, r.stack];
				}
				return [null, null];
			} };
			r.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
			var i = Object.getOwnPropertyDescriptor(r.DetermineComponentFrameRoot, "name");
			i && i.configurable && Object.defineProperty(r.DetermineComponentFrameRoot, "name", { value: "DetermineComponentFrameRoot" });
			var a = r.DetermineComponentFrameRoot(), o = a[0], s = a[1];
			if (o && s) {
				var c = o.split("\n"), l = s.split("\n");
				for (i = r = 0; r < c.length && !c[r].includes("DetermineComponentFrameRoot");) r++;
				for (; i < l.length && !l[i].includes("DetermineComponentFrameRoot");) i++;
				if (r === c.length || i === l.length) for (r = c.length - 1, i = l.length - 1; 1 <= r && 0 <= i && c[r] !== l[i];) i--;
				for (; 1 <= r && 0 <= i; r--, i--) if (c[r] !== l[i]) {
					if (r !== 1 || i !== 1) do
						if (r--, i--, 0 > i || c[r] !== l[i]) {
							var u = "\n" + c[r].replace(" at new ", " at ");
							return e.displayName && u.includes("<anonymous>") && (u = u.replace("<anonymous>", e.displayName)), u;
						}
					while (1 <= r && 0 <= i);
					break;
				}
			}
		} finally {
			pt = !1, Error.prepareStackTrace = n;
		}
		return (n = e ? e.displayName || e.name : "") ? ft(n) : "";
	}
	function ht(e, t) {
		switch (e.tag) {
			case 26:
			case 27:
			case 5: return ft(e.type);
			case 16: return ft("Lazy");
			case 13: return e.child !== t && t !== null ? ft("Suspense Fallback") : ft("Suspense");
			case 19: return ft("SuspenseList");
			case 0:
			case 15: return mt(e.type, !1);
			case 11: return mt(e.type.render, !1);
			case 1: return mt(e.type, !0);
			case 31: return ft("Activity");
			case 30: return ft("ViewTransition");
			default: return "";
		}
	}
	function gt(e) {
		try {
			var t = "", n = null;
			do
				t += ht(e, n), n = e, e = e.return;
			while (e);
			return t;
		} catch (e) {
			return "\nError generating stack: " + e.message + "\n" + e.stack;
		}
	}
	var _t = Object.prototype.hasOwnProperty, vt = t.unstable_scheduleCallback, yt = t.unstable_cancelCallback, bt = t.unstable_shouldYield, xt = t.unstable_requestPaint, St = t.unstable_now, Ct = t.unstable_getCurrentPriorityLevel, wt = t.unstable_ImmediatePriority, Tt = t.unstable_UserBlockingPriority, Et = t.unstable_NormalPriority, en = t.unstable_LowPriority, tn = t.unstable_IdlePriority, nn = t.log, rn = t.unstable_setDisableYieldValue, an = null, on = null;
	function sn(e) {
		if (typeof nn == "function" && rn(e), on && typeof on.setStrictMode == "function") try {
			on.setStrictMode(an, e);
		} catch {}
	}
	var cn = Math.clz32 ? Math.clz32 : function(e) {
		return (e >>>= 0) == 0 ? 32 : 31 - (ln(e) / un | 0) | 0;
	}, ln = Math.log, un = Math.LN2, k = 256, dn = 262144, fn = 4194304;
	function pn(e) {
		var t = e & 42;
		if (t !== 0) return t;
		switch (e & -e) {
			case 1: return 1;
			case 2: return 2;
			case 4: return 4;
			case 8: return 8;
			case 16: return 16;
			case 32: return 32;
			case 64: return 64;
			case 128: return 128;
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072: return e & -e;
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return e & 3932160;
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432: return e & 62914560;
			case 67108864: return 67108864;
			case 0x8000000: return 0x8000000;
			case 268435456: return 268435456;
			case 536870912: return 536870912;
			case 0x40000000: return 0;
			default: return e;
		}
	}
	function mn(e, t, n) {
		var r = e.pendingLanes;
		if (r === 0) return 0;
		var i = 0, a = e.suspendedLanes, o = e.pingedLanes;
		e = e.warmLanes;
		var s = r & 0x7ffffff;
		return s === 0 ? (s = r & ~a) === 0 ? o === 0 ? n || (n = r & ~e) !== 0 && (i = pn(n)) : i = pn(o) : i = pn(s) : (r = s & ~a) === 0 ? (o &= s) === 0 ? n || (n = s & ~e) !== 0 && (i = pn(n)) : i = pn(o) : i = pn(r), i === 0 ? 0 : t !== 0 && t !== i && (t & a) === 0 && (a = i & -i, n = t & -t, a >= n || a === 32 && n & 4194048) ? t : i;
	}
	function hn(e, t) {
		return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
	}
	function gn(e, t) {
		t & 8 && (t |= t & 32);
		var n = e.entangledLanes;
		if (n !== 0) for (e = e.entanglements, n &= t; 0 < n;) {
			var r = 31 - cn(n), i = 1 << r;
			t |= e[r], n &= ~i;
		}
		return t;
	}
	function _n(e, t) {
		switch (e) {
			case 1:
			case 2:
			case 4:
			case 8:
			case 64: return t + 250;
			case 16:
			case 32:
			case 128:
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072:
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return t + 5e3;
			default: return -1;
		}
	}
	function vn() {
		var e = fn;
		return !((fn <<= 1) & 62914560) && (fn = 4194304), e;
	}
	function yn(e) {
		for (var t = [], n = 0; 31 > n; n++) t.push(e);
		return t;
	}
	function bn(e, t) {
		e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
	}
	function xn(e, t, n) {
		e.pendingLanes |= t, e.suspendedLanes &= ~t;
		var r = 31 - cn(t);
		e.entangledLanes |= t, e.entanglements[r] = e.entanglements[r] | 0x40000000 | n & 261930;
	}
	function Sn(e, t) {
		var n = e.entangledLanes |= t;
		for (e = e.entanglements; n;) {
			var r = 31 - cn(n), i = 1 << r;
			i & t | e[r] & t && (e[r] |= t), n &= ~i;
		}
	}
	function Cn(e, t) {
		var n = t & -t;
		return ((n = n & 42 ? 1 : wn(n)) & (e.suspendedLanes | t)) === 0 ? n : 0;
	}
	function wn(e) {
		switch (e) {
			case 2:
				e = 1;
				break;
			case 8:
				e = 4;
				break;
			case 32:
				e = 16;
				break;
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072:
			case 262144:
			case 524288:
			case 1048576:
			case 2097152:
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432:
				e = 128;
				break;
			case 268435456:
				e = 0x8000000;
				break;
			default: e = 0;
		}
		return e;
	}
	function Tn(e) {
		return e &= -e, 2 < e ? 8 < e ? e & 0x7ffffff ? 32 : 268435456 : 8 : 2;
	}
	function En() {
		var e = D.p;
		return e === 0 ? (e = window.event) === void 0 ? 32 : p5(e.type) : e;
	}
	function er(e, t) {
		var n = D.p;
		try {
			return D.p = e, t();
		} finally {
			D.p = n;
		}
	}
	var tr = Math.random().toString(36).slice(2), nr = "__reactFiber$" + tr, rr = "__reactProps$" + tr, ir = "__reactContainer$" + tr, ar = "__reactEvents$" + tr, or = "__reactListeners$" + tr, sr = "__reactHandles$" + tr, cr = "__reactResources$" + tr, lr = "__reactMarker$" + tr, ur = "__reactLoad$" + tr;
	function dr(e) {
		delete e[nr], delete e[rr], delete e[or], delete e[sr];
	}
	function fr(e) {
		var t;
		if (t = e[nr]) return t;
		for (var n = e.parentNode; n;) {
			if (t = n[ir] || n[nr]) {
				if (n = t.alternate, t.child !== null || n !== null && n.child !== null) for (e = h8(e); e !== null;) {
					if (n = e[nr]) return n;
					e = h8(e);
				}
				return t;
			}
			e = n, n = e.parentNode;
		}
		return null;
	}
	function pr(e) {
		if (e = e[nr] || e[ir]) {
			var t = e.tag;
			if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3) return e;
		}
		return null;
	}
	function mr(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
		throw Error(i(33));
	}
	function hr(e) {
		var t = e[cr];
		return t ||= e[cr] = {
			hoistableStyles: /* @__PURE__ */ new Map(),
			hoistableScripts: /* @__PURE__ */ new Map()
		};
	}
	function A(e) {
		e[lr] = !0;
	}
	function gr(e) {
		e[ur] = void 0;
	}
	var _r = /* @__PURE__ */ new Set(), vr = {};
	function yr(e, t) {
		br(e, t), br(e + "Capture", t);
	}
	function br(e, t) {
		for (vr[e] = t, e = 0; e < t.length; e++) _r.add(t[e]);
	}
	var xr = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"), Sr = {}, Cr = {}, j = !1;
	function wr() {
		var e = j;
		return j = !1, e;
	}
	function Tr(e, t, n) {
		if (_t.call(Cr, t) || !_t.call(Sr, t) && (xr.test(t) ? Cr[t] = !0 : (Sr[t] = !0, 0))) {
			if (n === null) e.removeAttribute(t);
			else {
				switch (typeof n) {
					case "undefined":
					case "function":
					case "symbol":
						e.removeAttribute(t);
						return;
					case "boolean":
						var r = t.toLowerCase().slice(0, 5);
						if (r !== "data-" && r !== "aria-") {
							e.removeAttribute(t);
							return;
						}
				}
				e.setAttribute(t, n);
			}
		}
	}
	function Er(e, t, n) {
		if (n === null) e.removeAttribute(t);
		else {
			switch (typeof n) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					e.removeAttribute(t);
					return;
			}
			e.setAttribute(t, n);
		}
	}
	function ei(e, t, n, r) {
		if (r === null) e.removeAttribute(n);
		else {
			switch (typeof r) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					e.removeAttribute(n);
					return;
			}
			e.setAttributeNS(t, n, r);
		}
	}
	function ti(e) {
		switch (typeof e) {
			case "bigint":
			case "boolean":
			case "number":
			case "string":
			case "undefined":
			case "object": return e;
			default: return "";
		}
	}
	function ni(e) {
		var t = e.type;
		return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
	}
	function ri(e) {
		if (!e._valueTracker) {
			var t = ni(e) ? "checked" : "value";
			e._valueTracker = function(e, t, n) {
				var r = Object.getOwnPropertyDescriptor(e.constructor.prototype, t);
				if (!e.hasOwnProperty(t) && r !== void 0 && typeof r.get == "function" && typeof r.set == "function") {
					var i = r.get, a = r.set;
					return Object.defineProperty(e, t, {
						configurable: !0,
						get: function() {
							return i.call(this);
						},
						set: function(e) {
							n = "" + e, a.call(this, e);
						}
					}), Object.defineProperty(e, t, { enumerable: r.enumerable }), {
						getValue: function() {
							return n;
						},
						setValue: function(e) {
							n = "" + e;
						},
						stopTracking: function() {
							e._valueTracker = null, delete e[t];
						}
					};
				}
			}(e, t, "" + e[t]);
		}
	}
	function ii(e) {
		if (!e) return !1;
		var t = e._valueTracker;
		if (!t) return !0;
		var n = t.getValue(), r = "";
		return e && (r = ni(e) ? e.checked ? "true" : "false" : e.value), (e = r) !== n && (t.setValue(e), !0);
	}
	var ai = /[\n"\\]/g;
	function oi(e) {
		return e.replace(ai, function(e) {
			return "\\" + e.charCodeAt(0).toString(16) + " ";
		});
	}
	function si(e, t, n, r, i, a, o, s) {
		e.name = "", o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" ? e.type = o : e.removeAttribute("type"), t == null ? o !== "submit" && o !== "reset" || e.removeAttribute("value") : o === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + ti(t)) : e.value !== "" + ti(t) && (e.value = "" + ti(t)), t == null ? n == null ? r != null && e.removeAttribute("value") : li(e, ti(n)) : o === "number" && e.value == t ? li(e, ti(e.value)) : li(e, ti(t)), i == null && a != null && (e.defaultChecked = !!a), i != null && (e.checked = i && typeof i != "function" && typeof i != "symbol"), s != null && typeof s != "function" && typeof s != "symbol" && typeof s != "boolean" ? e.name = "" + ti(s) : e.removeAttribute("name");
	}
	function ci(e, t, n, r, i, a, o, s) {
		if (a != null && typeof a != "function" && typeof a != "symbol" && typeof a != "boolean" && (e.type = a), t != null || n != null) {
			if (!(a !== "submit" && a !== "reset" || t != null)) {
				ri(e);
				return;
			}
			n = n == null ? "" : "" + ti(n), t = t == null ? n : "" + ti(t), s || t === e.value || (e.value = t), e.defaultValue = t;
		}
		r ??= i, r = typeof r != "function" && typeof r != "symbol" && !!r, e.checked = s ? e.checked : !!r, e.defaultChecked = !!r, o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" && (e.name = o), ri(e);
	}
	function li(e, t) {
		e.defaultValue !== "" + t && (e.defaultValue = "" + t);
	}
	function ui(e, t, n, r) {
		if (e = e.options, t) {
			t = {};
			for (var i = 0; i < n.length; i++) t["$" + n[i]] = !0;
			for (n = 0; n < e.length; n++) i = t.hasOwnProperty("$" + e[n].value), e[n].selected !== i && (e[n].selected = i), i && r && (e[n].defaultSelected = !0);
		} else {
			for (n = "" + ti(n), t = null, i = 0; i < e.length; i++) {
				if (e[i].value === n) {
					e[i].selected = !0, r && (e[i].defaultSelected = !0);
					return;
				}
				t !== null || e[i].disabled || (t = e[i]);
			}
			t !== null && (t.selected = !0);
		}
	}
	function di(e, t, n) {
		t != null && ((t = "" + ti(t)) !== e.value && (e.value = t), n == null) ? e.defaultValue !== t && (e.defaultValue = t) : e.defaultValue = n == null ? "" : "" + ti(n);
	}
	function fi(e, t, n, r) {
		if (t == null) {
			if (r != null) {
				if (n != null) throw Error(i(92));
				if (Ce(r)) {
					if (1 < r.length) throw Error(i(93));
					r = r[0];
				}
				n = r;
			}
			t = n ??= "";
		}
		n = ti(t), e.defaultValue = n, (r = e.textContent) === n && r !== "" && r !== null && (e.value = r), ri(e);
	}
	function pi(e, t) {
		if (t) {
			var n = e.firstChild;
			if (n && n === e.lastChild && n.nodeType === 3) {
				n.nodeValue = t;
				return;
			}
		}
		e.textContent = t;
	}
	var mi = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
	function hi(e, t, n) {
		var r = t.indexOf("--") === 0;
		n == null || typeof n == "boolean" || n === "" ? r ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : r ? e.setProperty(t, n) : typeof n != "number" || n === 0 || mi.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px";
	}
	function gi(e, t, n) {
		if (t != null && typeof t != "object") throw Error(i(62));
		if (e = e.style, n != null) {
			for (var r in n) !n.hasOwnProperty(r) || t != null && t.hasOwnProperty(r) || (r.indexOf("--") === 0 ? e.setProperty(r, "") : r === "float" ? e.cssFloat = "" : e[r] = "", j = !0);
			for (var a in t) r = t[a], t.hasOwnProperty(a) && n[a] !== r && (hi(e, a, r), j = !0);
		} else for (var o in t) t.hasOwnProperty(o) && hi(e, o, t[o]);
	}
	function _i(e) {
		if (e.indexOf("-") === -1) return !1;
		switch (e) {
			case "annotation-xml":
			case "color-profile":
			case "font-face":
			case "font-face-src":
			case "font-face-uri":
			case "font-face-format":
			case "font-face-name":
			case "missing-glyph": return !1;
			default: return !0;
		}
	}
	var vi = /* @__PURE__ */ new Map([
		["acceptCharset", "accept-charset"],
		["htmlFor", "for"],
		["httpEquiv", "http-equiv"],
		["crossOrigin", "crossorigin"],
		["accentHeight", "accent-height"],
		["alignmentBaseline", "alignment-baseline"],
		["arabicForm", "arabic-form"],
		["baselineShift", "baseline-shift"],
		["capHeight", "cap-height"],
		["clipPath", "clip-path"],
		["clipRule", "clip-rule"],
		["colorInterpolation", "color-interpolation"],
		["colorInterpolationFilters", "color-interpolation-filters"],
		["colorProfile", "color-profile"],
		["colorRendering", "color-rendering"],
		["dominantBaseline", "dominant-baseline"],
		["enableBackground", "enable-background"],
		["fillOpacity", "fill-opacity"],
		["fillRule", "fill-rule"],
		["floodColor", "flood-color"],
		["floodOpacity", "flood-opacity"],
		["fontFamily", "font-family"],
		["fontSize", "font-size"],
		["fontSizeAdjust", "font-size-adjust"],
		["fontStretch", "font-stretch"],
		["fontStyle", "font-style"],
		["fontVariant", "font-variant"],
		["fontWeight", "font-weight"],
		["glyphName", "glyph-name"],
		["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
		["glyphOrientationVertical", "glyph-orientation-vertical"],
		["horizAdvX", "horiz-adv-x"],
		["horizOriginX", "horiz-origin-x"],
		["imageRendering", "image-rendering"],
		["letterSpacing", "letter-spacing"],
		["lightingColor", "lighting-color"],
		["markerEnd", "marker-end"],
		["markerMid", "marker-mid"],
		["markerStart", "marker-start"],
		["maskType", "mask-type"],
		["overlinePosition", "overline-position"],
		["overlineThickness", "overline-thickness"],
		["paintOrder", "paint-order"],
		["panose-1", "panose-1"],
		["pointerEvents", "pointer-events"],
		["renderingIntent", "rendering-intent"],
		["shapeRendering", "shape-rendering"],
		["stopColor", "stop-color"],
		["stopOpacity", "stop-opacity"],
		["strikethroughPosition", "strikethrough-position"],
		["strikethroughThickness", "strikethrough-thickness"],
		["strokeDasharray", "stroke-dasharray"],
		["strokeDashoffset", "stroke-dashoffset"],
		["strokeLinecap", "stroke-linecap"],
		["strokeLinejoin", "stroke-linejoin"],
		["strokeMiterlimit", "stroke-miterlimit"],
		["strokeOpacity", "stroke-opacity"],
		["strokeWidth", "stroke-width"],
		["textAnchor", "text-anchor"],
		["textDecoration", "text-decoration"],
		["textRendering", "text-rendering"],
		["transformOrigin", "transform-origin"],
		["underlinePosition", "underline-position"],
		["underlineThickness", "underline-thickness"],
		["unicodeBidi", "unicode-bidi"],
		["unicodeRange", "unicode-range"],
		["unitsPerEm", "units-per-em"],
		["vAlphabetic", "v-alphabetic"],
		["vHanging", "v-hanging"],
		["vIdeographic", "v-ideographic"],
		["vMathematical", "v-mathematical"],
		["vectorEffect", "vector-effect"],
		["vertAdvY", "vert-adv-y"],
		["vertOriginX", "vert-origin-x"],
		["vertOriginY", "vert-origin-y"],
		["wordSpacing", "word-spacing"],
		["writingMode", "writing-mode"],
		["xmlnsXlink", "xmlns:xlink"],
		["xHeight", "x-height"]
	]), yi = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
	function bi(e) {
		return yi.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
	}
	function xi() {}
	var Si = null;
	function Ci(e) {
		return (e = e.target || e.srcElement || window).correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
	}
	var wi = null, Ti = null;
	function Ei(e) {
		var t = pr(e);
		if (t && (e = t.stateNode)) {
			var n = e[rr] || null;
			switch (e = t.stateNode, t.type) {
				case "input":
					if (si(e, n.value, n.defaultValue, n.defaultValue, n.checked, n.defaultChecked, n.type, n.name), t = n.name, n.type === "radio" && t != null) {
						for (n = e; n.parentNode;) n = n.parentNode;
						for (n = n.querySelectorAll("input[name=\"" + oi("" + t) + "\"][type=\"radio\"]"), t = 0; t < n.length; t++) {
							var r = n[t];
							if (r !== e && r.form === e.form) {
								var a = r[rr] || null;
								if (!a) throw Error(i(90));
								si(r, a.value, a.defaultValue, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name);
							}
						}
						for (t = 0; t < n.length; t++) (r = n[t]).form === e.form && ii(r);
					}
					break;
				case "textarea":
					di(e, n.value, n.defaultValue);
					break;
				case "select": (t = n.value) != null && ui(e, !!n.multiple, t, !1);
			}
		}
	}
	var ea = !1;
	function ta(e, t, n) {
		if (ea) return e(t, n);
		ea = !0;
		try {
			return e(t);
		} finally {
			if (ea = !1, (wi !== null || Ti !== null) && (E2(), wi && (t = wi, e = Ti, Ti = wi = null, Ei(t), e))) for (t = 0; t < e.length; t++) Ei(e[t]);
		}
	}
	function na(e, t) {
		var n = e.stateNode;
		if (n === null) return null;
		var r = n[rr] || null;
		if (r === null) return null;
		switch (n = r[t], t) {
			case "onClick":
			case "onClickCapture":
			case "onDoubleClick":
			case "onDoubleClickCapture":
			case "onMouseDown":
			case "onMouseDownCapture":
			case "onMouseMove":
			case "onMouseMoveCapture":
			case "onMouseUp":
			case "onMouseUpCapture":
			case "onMouseEnter":
				(r = !r.disabled) || (e = e.type, r = e !== "button" && e !== "input" && e !== "select" && e !== "textarea"), e = !r;
				break;
			default: e = !1;
		}
		if (e) return null;
		if (n && typeof n != "function") throw Error(i(231, t, typeof n));
		return n;
	}
	var ra = typeof window < "u" && window.document !== void 0 && window.document.createElement !== void 0, ia = !1;
	if (ra) try {
		var aa = {};
		Object.defineProperty(aa, "passive", { get: function() {
			ia = !0;
		} }), window.addEventListener("test", aa, aa), window.removeEventListener("test", aa, aa);
	} catch {
		ia = !1;
	}
	var oa = null, sa = null, ca = null;
	function la() {
		if (ca) return ca;
		var e, t = sa, n = t.length, r, i = "value" in oa ? oa.value : oa.textContent, a = i.length;
		for (e = 0; e < n && t[e] === i[e]; e++);
		var o = n - e;
		for (r = 1; r <= o && t[n - r] === i[a - r]; r++);
		return ca = i.slice(e, 1 < r ? 1 - r : void 0);
	}
	function ua(e) {
		var t = e.keyCode;
		return "charCode" in e ? (e = e.charCode) === 0 && t === 13 && (e = 13) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
	}
	function da() {
		return !0;
	}
	function fa() {
		return !1;
	}
	function pa(e) {
		function t(t, n, r, i, a) {
			for (var o in this._reactName = t, this._targetInst = r, this.type = n, this.nativeEvent = i, this.target = a, this.currentTarget = null, e) e.hasOwnProperty(o) && (t = e[o], this[o] = t ? t(i) : i[o]);
			return this.isDefaultPrevented = (i.defaultPrevented == null ? !1 === i.returnValue : i.defaultPrevented) ? da : fa, this.isPropagationStopped = fa, this;
		}
		return C(t.prototype, {
			preventDefault: function() {
				this.defaultPrevented = !0;
				var e = this.nativeEvent;
				e && (e.preventDefault ? e.preventDefault() : typeof e.returnValue != "unknown" && (e.returnValue = !1), this.isDefaultPrevented = da);
			},
			stopPropagation: function() {
				var e = this.nativeEvent;
				e && (e.stopPropagation ? e.stopPropagation() : typeof e.cancelBubble != "unknown" && (e.cancelBubble = !0), this.isPropagationStopped = da);
			},
			persist: function() {},
			isPersistent: da
		}), t;
	}
	var ma = {
		eventPhase: 0,
		bubbles: 0,
		cancelable: 0,
		timeStamp: function(e) {
			return e.timeStamp || Date.now();
		},
		defaultPrevented: 0,
		isTrusted: 0
	}, ha = pa(ma), ga = C({}, ma, {
		view: 0,
		detail: 0
	}), _a = pa(ga), va, ya, ba, xa = C({}, ga, {
		screenX: 0,
		screenY: 0,
		clientX: 0,
		clientY: 0,
		pageX: 0,
		pageY: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		getModifierState: ao,
		button: 0,
		buttons: 0,
		relatedTarget: function(e) {
			return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
		},
		movementX: function(e) {
			return "movementX" in e ? e.movementX : (e !== ba && (ba && e.type === "mousemove" ? (va = e.screenX - ba.screenX, ya = e.screenY - ba.screenY) : ya = va = 0, ba = e), va);
		},
		movementY: function(e) {
			return "movementY" in e ? e.movementY : ya;
		}
	}), Sa = pa(xa), Ca = pa(C({}, xa, { dataTransfer: 0 })), wa = pa(C({}, ga, { relatedTarget: 0 })), Ta = pa(C({}, ma, {
		animationName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), Ea = pa(C({}, ma, { clipboardData: function(e) {
		return "clipboardData" in e ? e.clipboardData : window.clipboardData;
	} })), eo = pa(C({}, ma, { data: 0 })), to = {
		Esc: "Escape",
		Spacebar: " ",
		Left: "ArrowLeft",
		Up: "ArrowUp",
		Right: "ArrowRight",
		Down: "ArrowDown",
		Del: "Delete",
		Win: "OS",
		Menu: "ContextMenu",
		Apps: "ContextMenu",
		Scroll: "ScrollLock",
		MozPrintableKey: "Unidentified"
	}, no = {
		8: "Backspace",
		9: "Tab",
		12: "Clear",
		13: "Enter",
		16: "Shift",
		17: "Control",
		18: "Alt",
		19: "Pause",
		20: "CapsLock",
		27: "Escape",
		32: " ",
		33: "PageUp",
		34: "PageDown",
		35: "End",
		36: "Home",
		37: "ArrowLeft",
		38: "ArrowUp",
		39: "ArrowRight",
		40: "ArrowDown",
		45: "Insert",
		46: "Delete",
		112: "F1",
		113: "F2",
		114: "F3",
		115: "F4",
		116: "F5",
		117: "F6",
		118: "F7",
		119: "F8",
		120: "F9",
		121: "F10",
		122: "F11",
		123: "F12",
		144: "NumLock",
		145: "ScrollLock",
		224: "Meta"
	}, ro = {
		Alt: "altKey",
		Control: "ctrlKey",
		Meta: "metaKey",
		Shift: "shiftKey"
	};
	function io(e) {
		var t = this.nativeEvent;
		return t.getModifierState ? t.getModifierState(e) : (e = ro[e]) ? !!t[e] : !1;
	}
	function ao() {
		return io;
	}
	var oo = pa(C({}, ga, {
		key: function(e) {
			if (e.key) {
				var t = to[e.key] || e.key;
				if (t !== "Unidentified") return t;
			}
			return e.type === "keypress" ? (e = ua(e)) === 13 ? "Enter" : String.fromCharCode(e) : e.type === "keydown" || e.type === "keyup" ? no[e.keyCode] || "Unidentified" : "";
		},
		code: 0,
		location: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		repeat: 0,
		locale: 0,
		getModifierState: ao,
		charCode: function(e) {
			return e.type === "keypress" ? ua(e) : 0;
		},
		keyCode: function(e) {
			return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		},
		which: function(e) {
			return e.type === "keypress" ? ua(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		}
	})), so = pa(C({}, xa, {
		pointerId: 0,
		width: 0,
		height: 0,
		pressure: 0,
		tangentialPressure: 0,
		tiltX: 0,
		tiltY: 0,
		twist: 0,
		pointerType: 0,
		isPrimary: 0
	})), co = pa(C({}, ma, { submitter: 0 })), lo = pa(C({}, ga, {
		touches: 0,
		targetTouches: 0,
		changedTouches: 0,
		altKey: 0,
		metaKey: 0,
		ctrlKey: 0,
		shiftKey: 0,
		getModifierState: ao
	})), uo = pa(C({}, ma, {
		propertyName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), fo = pa(C({}, xa, {
		deltaX: function(e) {
			return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
		},
		deltaY: function(e) {
			return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
		},
		deltaZ: 0,
		deltaMode: 0
	})), po = pa(C({}, ma, {
		newState: 0,
		oldState: 0,
		source: 0
	})), mo = [
		9,
		13,
		27,
		32
	], ho = ra && "CompositionEvent" in window, go = null;
	ra && "documentMode" in document && (go = document.documentMode);
	var _o = ra && "TextEvent" in window && !go, vo = ra && (!ho || go && 8 < go && 11 >= go), yo = " ", bo = !1;
	function xo(e, t) {
		switch (e) {
			case "keyup": return mo.indexOf(t.keyCode) !== -1;
			case "keydown": return t.keyCode !== 229;
			case "keypress":
			case "mousedown":
			case "focusout": return !0;
			default: return !1;
		}
	}
	function So(e) {
		return typeof (e = e.detail) == "object" && "data" in e ? e.data : null;
	}
	var Co = !1, wo = {
		color: !0,
		date: !0,
		datetime: !0,
		"datetime-local": !0,
		email: !0,
		month: !0,
		number: !0,
		password: !0,
		range: !0,
		search: !0,
		tel: !0,
		text: !0,
		time: !0,
		url: !0,
		week: !0
	};
	function To(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t === "input" ? !!wo[e.type] : t === "textarea";
	}
	function Eo(e, t, n, r) {
		wi ? Ti ? Ti.push(r) : Ti = [r] : wi = r, t = n6(t, "onChange"), 0 < t.length && (n = new ha("onChange", "change", null, n, r), e.push({
			event: n,
			listeners: t
		}));
	}
	var es = null, ts = null;
	function ns(e) {
		S3(e, 0);
	}
	function M(e) {
		if (ii(mr(e))) return e;
	}
	function rs(e, t) {
		if (e === "change") return t;
	}
	var is = !1;
	if (ra) {
		var as;
		if (ra) {
			var os = "oninput" in document;
			if (!os) {
				var ss = document.createElement("div");
				ss.setAttribute("oninput", "return;"), os = typeof ss.oninput == "function";
			}
			as = os;
		} else as = !1;
		is = as && (!document.documentMode || 9 < document.documentMode);
	}
	function cs() {
		es && (es.detachEvent("onpropertychange", ls), ts = es = null);
	}
	function ls(e) {
		if (e.propertyName === "value" && M(ts)) {
			var t = [];
			Eo(t, ts, e, Ci(e)), ta(ns, t);
		}
	}
	function us(e, t, n) {
		e === "focusin" ? (cs(), es = t, ts = n, es.attachEvent("onpropertychange", ls)) : e === "focusout" && cs();
	}
	function ds(e) {
		if (e === "selectionchange" || e === "keyup" || e === "keydown") return M(ts);
	}
	function fs(e, t) {
		if (e === "click") return M(t);
	}
	function ps(e, t) {
		if (e === "input" || e === "change") return M(t);
	}
	var ms = typeof Object.is == "function" ? Object.is : function(e, t) {
		return e === t && (e !== 0 || 1 / e == 1 / t) || e !== e && t !== t;
	};
	function hs(e, t) {
		if (ms(e, t)) return !0;
		if (typeof e != "object" || !e || typeof t != "object" || !t) return !1;
		var n = Object.keys(e), r = Object.keys(t);
		if (n.length !== r.length) return !1;
		for (r = 0; r < n.length; r++) {
			var i = n[r];
			if (!_t.call(t, i) || !ms(e[i], t[i])) return !1;
		}
		return !0;
	}
	function gs(e) {
		if ((e ||= typeof document < "u" ? document : void 0) === void 0) return null;
		try {
			return e.activeElement || e.body;
		} catch {
			return e.body;
		}
	}
	function _s(e) {
		for (; e && e.firstChild;) e = e.firstChild;
		return e;
	}
	function vs(e, t) {
		var n = _s(e);
		e = 0;
		for (var r; n;) {
			if (n.nodeType === 3) {
				if (r = e + n.textContent.length, e <= t && r >= t) return {
					node: n,
					offset: t - e
				};
				e = r;
			}
			e: {
				for (; n;) {
					if (n.nextSibling) {
						n = n.nextSibling;
						break e;
					}
					n = n.parentNode;
				}
				n = void 0;
			}
			n = _s(n);
		}
	}
	function ys(e, t) {
		return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? ys(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
	}
	function bs(e) {
		e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
		for (var t = gs(e.document); t instanceof e.HTMLIFrameElement;) {
			try {
				var n = typeof t.contentWindow.location.href == "string";
			} catch {
				n = !1;
			}
			if (n) e = t.contentWindow;
			else break;
			t = gs(e.document);
		}
		return t;
	}
	function xs(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
	}
	var Ss = ra && "documentMode" in document && 11 >= document.documentMode, Cs = null, ws = null, Ts = null, Es = !1;
	function ec(e, t, n) {
		var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
		Es || Cs == null || Cs !== gs(r) || (r = Cs, "selectionStart" in r && xs(r) ? r = {
			start: r.selectionStart,
			end: r.selectionEnd
		} : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = {
			anchorNode: r.anchorNode,
			anchorOffset: r.anchorOffset,
			focusNode: r.focusNode,
			focusOffset: r.focusOffset
		}), Ts && hs(Ts, r) || (Ts = r, r = n6(ws, "onSelect"), 0 < r.length && (t = new ha("onSelect", "select", null, t, n), e.push({
			event: t,
			listeners: r
		}), t.target = Cs)));
	}
	function tc(e, t) {
		var n = {};
		return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
	}
	var nc = {
		animationend: tc("Animation", "AnimationEnd"),
		animationiteration: tc("Animation", "AnimationIteration"),
		animationstart: tc("Animation", "AnimationStart"),
		transitionrun: tc("Transition", "TransitionRun"),
		transitionstart: tc("Transition", "TransitionStart"),
		transitioncancel: tc("Transition", "TransitionCancel"),
		transitionend: tc("Transition", "TransitionEnd")
	}, rc = {}, ic = {};
	ra && (ic = document.createElement("div").style, "AnimationEvent" in window || (delete nc.animationend.animation, delete nc.animationiteration.animation, delete nc.animationstart.animation), "TransitionEvent" in window || delete nc.transitionend.transition);
	function ac(e) {
		if (rc[e]) return rc[e];
		if (!nc[e]) return e;
		var t = nc[e], n;
		for (n in t) if (t.hasOwnProperty(n) && n in ic) return rc[e] = t[n];
		return e;
	}
	var oc = ac("animationend"), sc = ac("animationiteration"), cc = ac("animationstart"), lc = ac("transitionrun"), uc = ac("transitionstart"), dc = ac("transitioncancel"), fc = ac("transitionend"), pc = /* @__PURE__ */ new Map(), mc = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
	mc.push("scrollEnd");
	function hc(e, t) {
		pc.set(e, t), yr(t, [e]);
	}
	var gc = 0;
	function _c(e, t) {
		if (e.name != null && e.name !== "auto") return e.name;
		if (t.autoName !== null) return t.autoName;
		e = s2.identifierPrefix;
		var n = gc++;
		return e = "_" + e + "t_" + n.toString(32) + "_", t.autoName = e;
	}
	function vc(e) {
		if (e == null || typeof e == "string") return e;
		var t = null, n = h2;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = e[n[r]];
			if (i != null) {
				if (i === "none") return "none";
				t = t == null ? i : t + (" " + i);
			}
		}
		return t ?? e.default;
	}
	function yc(e, t) {
		return e = vc(e), (t = vc(t)) == null ? e === "auto" ? null : e : t === "auto" ? null : t;
	}
	var bc = typeof reportError == "function" ? reportError : function(e) {
		if (typeof window == "object" && typeof window.ErrorEvent == "function") {
			var t = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: typeof e == "object" && e && typeof e.message == "string" ? String(e.message) : String(e),
				error: e
			});
			if (!window.dispatchEvent(t)) return;
		} else if (typeof process == "object" && typeof process.emit == "function") {
			process.emit("uncaughtException", e);
			return;
		}
		console.error(e);
	}, xc = [], Sc = 0, Cc = 0;
	function wc() {
		for (var e = Sc, t = Cc = Sc = 0; t < e;) {
			var n = xc[t];
			xc[t++] = null;
			var r = xc[t];
			xc[t++] = null;
			var i = xc[t];
			xc[t++] = null;
			var a = xc[t];
			if (xc[t++] = null, r !== null && i !== null) {
				var o = r.pending;
				o === null ? i.next = i : (i.next = o.next, o.next = i), r.pending = i;
			}
			a !== 0 && tl(n, i, a);
		}
	}
	function Tc(e, t, n, r) {
		xc[Sc++] = e, xc[Sc++] = t, xc[Sc++] = n, xc[Sc++] = r, Cc |= r, e.lanes |= r, (e = e.alternate) !== null && (e.lanes |= r);
	}
	function Ec(e, t, n, r) {
		return Tc(e, t, n, r), nl(e);
	}
	function el(e, t) {
		return Tc(e, null, null, t), nl(e);
	}
	function tl(e, t, n) {
		e.lanes |= n;
		var r = e.alternate;
		r !== null && (r.lanes |= n);
		for (var i = !1, a = e.return; a !== null;) a.childLanes |= n, (r = a.alternate) !== null && (r.childLanes |= n), a.tag === 22 && ((e = a.stateNode) === null || e._visibility & 1 || (i = !0)), e = a, a = a.return;
		return e.tag === 3 ? (a = e.stateNode, i && t !== null && (i = 31 - cn(n), e = a.hiddenUpdates, (r = e[i]) === null ? e[i] = [t] : r.push(t), t.lane = n | 536870912), a) : null;
	}
	function nl(e) {
		if (50 < g2) throw g2 = 0, _2 = null, Error(i(185));
		for (var t = e.return; t !== null;) e = t, t = e.return;
		return e.tag === 3 ? e.stateNode : null;
	}
	var rl = {};
	function il(e, t, n, r) {
		this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
	}
	function al(e, t, n, r) {
		return new il(e, t, n, r);
	}
	function ol(e) {
		return !(!(e = e.prototype) || !e.isReactComponent);
	}
	function sl(e, t) {
		var n = e.alternate;
		return n === null ? (n = al(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 0x47f00000, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n;
	}
	function cl(e, t) {
		e.flags &= 0x47f00002;
		var n = e.alternate;
		return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}), e;
	}
	function ll(e, t, n, r, a, o) {
		var s = 0;
		if (typeof (r = e) == "function") ol(r) && (s = 1);
		else if (typeof r == "string") s = function(e, t, n) {
			if (n === 1 || t.itemProp != null) return !1;
			switch (e) {
				case "meta":
				case "title": return !0;
				case "style":
					if (typeof t.precedence != "string" || typeof t.href != "string" || t.href === "") break;
					return !0;
				case "link":
					if (typeof t.rel != "string" || typeof t.href != "string" || t.href === "" || t.onLoad || t.onError) break;
					return t.rel !== "stylesheet" || (e = t.disabled, typeof t.precedence == "string" && e == null);
				case "script": if (t.async && typeof t.async != "function" && typeof t.async != "symbol" && !t.onLoad && !t.onError && t.src && typeof t.src == "string") return !0;
			}
			return !1;
		}(e, n, nt.current) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
		else e: switch (r) {
			case me: return e = al(31, n, t, a), e.elementType = me, e.lanes = o, e;
			case oe: return ul(n.children, a, o, t);
			case w:
				s = 8, a |= 24;
				break;
			case se: return e = al(12, n, t, a | 2), e.elementType = se, e.lanes = o, e;
			case ue: return e = al(13, n, t, a), e.elementType = ue, e.lanes = o, e;
			case de: return e = al(19, n, t, a), e.elementType = de, e.lanes = o, e;
			case he:
			case _e: return e = a | 32, e = al(30, n, t, e), e.elementType = _e, e.lanes = o, e.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}, e;
			default:
				if (typeof r == "object" && r) switch (r.$$typeof) {
					case ce:
						s = 10;
						break e;
					case T:
						s = 9;
						break e;
					case le:
						s = 11;
						break e;
					case fe:
						s = 14;
						break e;
					case pe:
						s = 16, r = null;
						break e;
				}
				s = 29, n = Error(i(130, e === null ? "null" : typeof e, "")), r = null;
		}
		return t = al(s, n, t, a), t.elementType = e, t.type = r, t.lanes = o, t;
	}
	function ul(e, t, n, r) {
		return e = al(7, e, r, t), e.lanes = n, e;
	}
	function dl(e, t, n) {
		return e = al(6, e, null, t), e.lanes = n, e;
	}
	function fl(e) {
		var t = al(18, null, null, 0);
		return t.stateNode = e, t;
	}
	function pl(e, t, n) {
		return t = al(4, e.children === null ? [] : e.children, e.key, t), t.lanes = n, t.stateNode = {
			containerInfo: e.containerInfo,
			pendingChildren: null,
			implementation: e.implementation
		}, t;
	}
	var ml = /* @__PURE__ */ new WeakMap();
	function hl(e, t) {
		if (typeof e == "object" && e) {
			var n = ml.get(e);
			return n === void 0 ? (t = {
				value: e,
				source: t,
				stack: gt(t)
			}, ml.set(e, t), t) : n;
		}
		return {
			value: e,
			source: t,
			stack: gt(t)
		};
	}
	var gl = [], _l = 0, vl = null, yl = 0, bl = [], xl = 0, Sl = null, Cl = 1, wl = "";
	function Tl(e, t) {
		gl[_l++] = yl, gl[_l++] = vl, vl = e, yl = t;
	}
	function El(e, t, n) {
		bl[xl++] = Cl, bl[xl++] = wl, bl[xl++] = Sl, Sl = e;
		var r = Cl;
		e = wl;
		var i = 32 - cn(r) - 1;
		r &= ~(1 << i), n += 1;
		var a = 32 - cn(t) + i;
		if (30 < a) {
			var o = i - i % 5;
			a = (r & (1 << o) - 1).toString(32), r >>= o, i -= o, Cl = 1 << 32 - cn(t) + i | n << i | r, wl = a + e;
		} else Cl = 1 << a | n << i | r, wl = e;
	}
	function eu(e) {
		e.return !== null && (Tl(e, 1), El(e, 1, 0));
	}
	function tu(e) {
		for (; e === vl;) vl = gl[--_l], gl[_l] = null, yl = gl[--_l], gl[_l] = null;
		for (; e === Sl;) Sl = bl[--xl], bl[xl] = null, wl = bl[--xl], bl[xl] = null, Cl = bl[--xl], bl[xl] = null;
	}
	function nu(e, t) {
		bl[xl++] = Cl, bl[xl++] = wl, bl[xl++] = Sl, Cl = t.id, wl = t.overflow, Sl = e;
	}
	var ru = null, N = null, P = !1, iu = null, au = !1, ou = Error(i(519));
	function su(e) {
		throw pu(hl(Error(i(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML", "")), e)), ou;
	}
	function cu(e) {
		var t = e.stateNode, n = e.type, r = e.memoizedProps;
		switch (t[nr] = e, t[rr] = r, n) {
			case "dialog":
				Q("cancel", t), Q("close", t);
				break;
			case "iframe":
			case "object":
			case "embed":
				Q("load", t);
				break;
			case "video":
			case "audio":
				for (n = 0; n < b3.length; n++) Q(b3[n], t);
				break;
			case "source":
				Q("error", t);
				break;
			case "img":
			case "image":
			case "link":
				Q("error", t), Q("load", t);
				break;
			case "details":
				Q("toggle", t);
				break;
			case "input":
				Q("invalid", t), ci(t, r.value, r.defaultValue, r.checked, r.defaultChecked, r.type, r.name, !0);
				break;
			case "select":
				Q("invalid", t);
				break;
			case "textarea": Q("invalid", t), fi(t, r.value, r.defaultValue, r.children);
		}
		typeof (n = r.children) != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || !0 === r.suppressHydrationWarning || c6(t.textContent, n) ? (r.popover != null && (Q("beforetoggle", t), Q("toggle", t)), r.onScroll != null && Q("scroll", t), r.onScrollEnd != null && Q("scrollend", t), r.onClick != null && (t.onclick = xi), t = !0) : t = !1, t || su(e, !0);
	}
	function lu(e) {
		for (ru = e.return; ru;) switch (ru.tag) {
			case 5:
			case 31:
			case 13:
				au = !1;
				return;
			case 27:
			case 3:
				au = !0;
				return;
			default: ru = ru.return;
		}
	}
	function uu(e) {
		if (e !== ru) return !1;
		if (!P) return lu(e), P = !0, !1;
		var t = e.tag, n;
		if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = n === "form" || n === "button" || b6(e.type, e.memoizedProps)), n = !n), n && N && su(e), lu(e), t === 13) {
			if (e = e.memoizedState, !(e = e === null ? null : e.dehydrated)) throw Error(i(317));
			N = m8(e);
		} else if (t === 31) {
			if (e = e.memoizedState, !(e = e === null ? null : e.dehydrated)) throw Error(i(317));
			N = m8(e);
		} else t === 27 ? (t = N, tb(e.type) ? (e = p8, p8 = null, N = e) : N = t) : N = ru ? f8(e.stateNode.nextSibling) : null;
		return !0;
	}
	function du() {
		N = ru = null, P = !1;
	}
	function fu() {
		var e = iu;
		return e !== null && (e2 === null ? e2 = e : e2.push.apply(e2, e), iu = null), e;
	}
	function pu(e) {
		iu === null ? iu = [e] : iu.push(e);
	}
	var mu = et(null), hu = null, gu = null;
	function _u(e, t, n) {
		O(mu, t._currentValue), t._currentValue = n;
	}
	function vu(e) {
		e._currentValue = mu.current, tt(mu);
	}
	function yu(e, t, n) {
		for (; e !== null;) {
			var r = e.alternate;
			if ((e.childLanes & t) === t ? r !== null && (r.childLanes & t) !== t && (r.childLanes |= t) : (e.childLanes |= t, r !== null && (r.childLanes |= t)), e === n) break;
			e = e.return;
		}
	}
	function bu(e, t, n, r) {
		var a = e.child;
		for (a !== null && (a.return = e); a !== null;) {
			var o = a.dependencies;
			if (o !== null) {
				var s = a.child;
				o = o.firstContext;
				e: for (; o !== null;) {
					var c = o;
					o = a;
					for (var l = 0; l < t.length; l++) if (c.context === t[l]) {
						o.lanes |= n, (c = o.alternate) !== null && (c.lanes |= n), yu(o.return, n, e), r || (s = null);
						break e;
					}
					o = c.next;
				}
			} else if (a.tag === 18) {
				if ((s = a.return) === null) throw Error(i(341));
				s.lanes |= n, (o = s.alternate) !== null && (o.lanes |= n), yu(s, n, e), s = null;
			} else a.tag === 13 && a.memoizedState !== null && a.memoizedState.dehydrated === null ? (a.lanes |= n, (s = a.alternate) !== null && (s.lanes |= n), yu(a.return, n, e), s = a.child, s = s === null ? null : s.sibling) : s = a.child;
			if (s !== null) s.return = a;
			else for (s = a; s !== null;) {
				if (s === e) {
					s = null;
					break;
				}
				if ((a = s.sibling) !== null) {
					a.return = s.return, s = a;
					break;
				}
				s = s.return;
			}
			a = s;
		}
	}
	function xu(e, t, n, r) {
		e = null;
		for (var a = t, o = !1; a !== null;) {
			if (!o) {
				if (a.flags & 524288) o = !0;
				else if (a.flags & 262144) break;
			}
			if (a.tag === 10) {
				var s = a.alternate;
				if (s === null) throw Error(i(387));
				if ((s = s.memoizedProps) !== null) {
					var c = a.type;
					ms(a.pendingProps.value, s.value) || (e === null ? e = [c] : e.push(c));
				}
			} else if (a === at.current) {
				if ((s = a.alternate) === null) throw Error(i(387));
				s.memoizedState.memoizedState !== a.memoizedState.memoizedState && (e === null ? e = [wx] : e.push(wx));
			}
			a = a.return;
		}
		return e !== null && bu(t, e, n, r), t.flags |= 262144, e !== null;
	}
	function Su(e) {
		for (e = e.firstContext; e !== null;) {
			if (!ms(e.context._currentValue, e.memoizedValue)) return !0;
			e = e.next;
		}
		return !1;
	}
	function Cu(e) {
		hu = e, gu = null, (e = e.dependencies) !== null && (e.firstContext = null);
	}
	function wu(e) {
		return Eu(hu, e);
	}
	function Tu(e, t) {
		return hu === null && Cu(e), Eu(e, t);
	}
	function Eu(e, t) {
		var n = t._currentValue;
		if (t = {
			context: t,
			memoizedValue: n,
			next: null
		}, gu === null) {
			if (e === null) throw Error(i(308));
			gu = t, e.dependencies = {
				lanes: 0,
				firstContext: t
			}, e.flags |= 524288;
		} else gu = gu.next = t;
		return n;
	}
	var ed = typeof AbortController < "u" ? AbortController : function() {
		var e = [], t = this.signal = {
			aborted: !1,
			addEventListener: function(t, n) {
				e.push(n);
			}
		};
		this.abort = function() {
			t.aborted = !0, e.forEach(function(e) {
				return e();
			});
		};
	}, td = t.unstable_scheduleCallback, nd = t.unstable_NormalPriority, F = {
		$$typeof: ce,
		Consumer: null,
		Provider: null,
		_currentValue: null,
		_currentValue2: null,
		_threadCount: 0
	};
	function rd() {
		return {
			controller: new ed(),
			data: /* @__PURE__ */ new Map(),
			refCount: 0
		};
	}
	function id(e) {
		e.refCount--, e.refCount === 0 && td(nd, function() {
			e.controller.abort();
		});
	}
	function ad(e, t) {
		if (e.pendingLanes & 4194048) {
			var n = e.transitionTypes;
			for (n === null && (n = e.transitionTypes = []), e = 0; e < t.length; e++) {
				var r = t[e];
				n.indexOf(r) === -1 && n.push(r);
			}
		}
	}
	var od = null, sd = null, cd = 0, ld = 0, ud = null;
	function dd() {
		if (--cd === 0 && (od = null, sd !== null)) {
			ud !== null && (ud.status = "fulfilled");
			var e = sd;
			sd = null, ld = 0, ud = null;
			for (var t = 0; t < e.length; t++) (0, e[t])();
		}
	}
	function fd(e, t) {
		var n = [], r = {
			status: "pending",
			value: null,
			reason: null,
			then: function(e) {
				n.push(e);
			}
		};
		return e.then(function() {
			r.status = "fulfilled", r.value = t;
			for (var e = 0; e < n.length; e++) (0, n[e])(t);
		}, function(e) {
			for (r.status = "rejected", r.reason = e, e = 0; e < n.length; e++) (0, n[e])(void 0);
		}), r;
	}
	var pd = E.S;
	E.S = function(e, t) {
		if (r2 = St(), typeof t == "object" && t && typeof t.then == "function" && function(e, t) {
			if (sd === null) {
				var n = sd = [];
				cd = 0, ld = g3(), ud = {
					status: "pending",
					value: void 0,
					then: function(e) {
						n.push(e);
					}
				};
			}
			return cd++, t.then(dd, dd), t;
		}(e, t), od !== null) for (var n = r3; n !== null;) ad(n, od), n = n.next;
		if ((n = e.types) !== null) {
			for (var r = r3; r !== null;) ad(r, n), r = r.next;
			if (ld !== 0) {
				(r = od) === null && (r = od = []);
				for (var i = 0; i < n.length; i++) {
					var a = n[i];
					r.indexOf(a) === -1 && r.push(a);
				}
			}
		}
		pd !== null && pd(e, t);
	};
	var md = et(null);
	function hd() {
		var e = md.current;
		return e === null ? K.pooledCache : e;
	}
	function gd(e, t) {
		t === null ? O(md, md.current) : O(md, t.pool);
	}
	function _d() {
		var e = hd();
		return e === null ? null : {
			parent: F._currentValue,
			pool: e
		};
	}
	var vd = Error(i(460)), yd = Error(i(474)), bd = Error(i(542)), xd = { then: function() {} };
	function Sd(e) {
		return (e = e.status) === "fulfilled" || e === "rejected";
	}
	function Cd(e, t, n) {
		switch ((n = e[n]) === void 0 ? e.push(t) : n !== t && (t.then(xi, xi), t = n), t.status) {
			case "fulfilled": return t.value;
			case "rejected": throw e = t.reason, ef(e), e === void 0 && !("reason" in t) ? Error(i(600)) : e;
			default:
				if (typeof t.status == "string") t.then(xi, xi);
				else {
					if ((e = K) !== null && 100 < e.shellSuspendCounter) throw Error(i(482));
					e = t, e.status = "pending", e.then(function(e) {
						if (t.status === "pending") {
							var n = t;
							n.status = "fulfilled", n.value = e;
						}
					}, function(e) {
						if (t.status === "pending") {
							var n = t;
							n.status = "rejected", n.reason = e;
						}
					});
				}
				switch (t.status) {
					case "fulfilled": return t.value;
					case "rejected": throw e = t.reason, ef(e), e;
				}
				throw Td = t, vd;
		}
	}
	function wd(e) {
		try {
			return (0, e._init)(e._payload);
		} catch (e) {
			throw typeof e == "object" && e && typeof e.then == "function" ? (Td = e, vd) : e;
		}
	}
	var Td = null;
	function Ed() {
		if (Td === null) throw Error(i(459));
		var e = Td;
		return Td = null, e;
	}
	function ef(e) {
		if (e === vd || e === bd) throw Error(i(483));
	}
	var tf = null, nf = 0;
	function rf(e) {
		var t = nf;
		return nf += 1, tf === null && (tf = []), Cd(tf, e, t);
	}
	function af(e, t) {
		t = t.props.ref, e.ref = t === void 0 ? null : t;
	}
	function of(e, t) {
		throw t.$$typeof === re ? Error(i(525)) : (e = Object.prototype.toString.call(t), Error(i(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e)));
	}
	function sf(e) {
		function t(t, n) {
			if (e) {
				var r = t.deletions;
				r === null ? (t.deletions = [n], t.flags |= 16) : r.push(n);
			}
		}
		function n(n, r) {
			if (!e) return null;
			for (; r !== null;) t(n, r), r = r.sibling;
			return null;
		}
		function r(e) {
			for (var t = /* @__PURE__ */ new Map(); e !== null;) e.key === null ? t.set(e.index, e) : t.set(e.key, e), e = e.sibling;
			return t;
		}
		function a(e, t) {
			return e = sl(e, t), e.index = 0, e.sibling = null, e;
		}
		function o(t, n, r) {
			return t.index = r, e ? (r = t.alternate) === null ? (t.flags |= 0x8000002, n) : (r = r.index) < n ? (t.flags |= 2, n) : r : (t.flags |= 1048576, n);
		}
		function s(t) {
			return e && t.alternate === null && (t.flags |= 0x8000002), t;
		}
		function c(e, t, n, r) {
			return t = t === null || t.tag !== 6 ? dl(n, e.mode, r) : a(t, n), t.return = e, t;
		}
		function l(e, t, n, r) {
			var i = n.type;
			return i === oe ? (e = d(e, t, n.props.children, r, n.key), af(e, n), e) : (t = t !== null && (t.elementType === i || typeof i == "object" && i && i.$$typeof === pe && wd(i) === t.type) ? a(t, n.props) : ll(n.type, n.key, n.props, null, e.mode, r), af(t, n), t.return = e, t);
		}
		function u(e, t, n, r) {
			return t = t === null || t.tag !== 4 || t.stateNode.containerInfo !== n.containerInfo || t.stateNode.implementation !== n.implementation ? pl(n, e.mode, r) : a(t, n.children || []), t.return = e, t;
		}
		function d(e, t, n, r, i) {
			return t = t === null || t.tag !== 7 ? ul(n, e.mode, r, i) : a(t, n), t.return = e, t;
		}
		function f(e, t, n) {
			if (typeof t == "string" && t !== "" || typeof t == "number" || typeof t == "bigint") return t = dl("" + t, e.mode, n), t.return = e, t;
			if (typeof t == "object" && t) {
				switch (t.$$typeof) {
					case ie: return n = ll(t.type, t.key, t.props, null, e.mode, n), af(n, t), n.return = e, n;
					case ae: return t = pl(t, e.mode, n), t.return = e, t;
					case pe: return t = wd(t), f(e, t, n);
				}
				if (Ce(t) || be(t)) return t = ul(t, e.mode, n, null), t.return = e, t;
				if (typeof t.then == "function") return f(e, rf(t), n);
				if (t.$$typeof === ce) return f(e, Tu(e, t), n);
				of(e, t);
			}
			return null;
		}
		function p(e, t, n, r) {
			var i = t === null ? null : t.key;
			if (typeof n == "string" && n !== "" || typeof n == "number" || typeof n == "bigint") return i === null ? c(e, t, "" + n, r) : null;
			if (typeof n == "object" && n) {
				switch (n.$$typeof) {
					case ie: return n.key === i ? l(e, t, n, r) : null;
					case ae: return n.key === i ? u(e, t, n, r) : null;
					case pe: return n = wd(n), p(e, t, n, r);
				}
				if (Ce(n) || be(n)) return i === null ? d(e, t, n, r, null) : null;
				if (typeof n.then == "function") return p(e, t, rf(n), r);
				if (n.$$typeof === ce) return p(e, t, Tu(e, n), r);
				of(e, n);
			}
			return null;
		}
		function m(e, t, n, r, i) {
			if (typeof r == "string" && r !== "" || typeof r == "number" || typeof r == "bigint") return e = e.get(n) || null, c(t, e, "" + r, i);
			if (typeof r == "object" && r) {
				switch (r.$$typeof) {
					case ie: return e = e.get(r.key === null ? n : r.key) || null, l(t, e, r, i);
					case ae: return e = e.get(r.key === null ? n : r.key) || null, u(t, e, r, i);
					case pe: return r = wd(r), m(e, t, n, r, i);
				}
				if (Ce(r) || be(r)) return e = e.get(n) || null, d(t, e, r, i, null);
				if (typeof r.then == "function") return m(e, t, n, rf(r), i);
				if (r.$$typeof === ce) return m(e, t, n, Tu(t, r), i);
				of(t, r);
			}
			return null;
		}
		function h(c, l, u, d) {
			if (typeof u == "object" && u && u.type === oe && u.key === null && u.props.ref === void 0 && (u = u.props.children), typeof u == "object" && u) {
				switch (u.$$typeof) {
					case ie:
						e: {
							for (var g = u.key; l !== null;) {
								if (l.key === g) {
									if ((g = u.type) === oe) {
										if (l.tag === 7) {
											n(c, l.sibling), d = a(l, u.props.children), af(d, u), d.return = c, c = d;
											break e;
										}
									} else if (l.elementType === g || typeof g == "object" && g && g.$$typeof === pe && wd(g) === l.type) {
										n(c, l.sibling), d = a(l, u.props), af(d, u), d.return = c, c = d;
										break e;
									}
									n(c, l);
									break;
								}
								t(c, l), l = l.sibling;
							}
							d = u.type === oe ? ul(u.props.children, c.mode, d, u.key) : ll(u.type, u.key, u.props, null, c.mode, d), af(d, u), d.return = c, c = d;
						}
						return s(c);
					case ae:
						e: {
							for (g = u.key; l !== null;) {
								if (l.key === g) {
									if (l.tag === 4 && l.stateNode.containerInfo === u.containerInfo && l.stateNode.implementation === u.implementation) {
										n(c, l.sibling), d = a(l, u.children || []), d.return = c, c = d;
										break e;
									}
									n(c, l);
									break;
								}
								t(c, l), l = l.sibling;
							}
							d = pl(u, c.mode, d), d.return = c, c = d;
						}
						return s(c);
					case pe: return u = wd(u), h(c, l, u, d);
				}
				if (Ce(u)) return function(i, a, s, c) {
					for (var l = null, u = null, d = a, h = a = 0, g = null; d !== null && h < s.length; h++) {
						d.index > h ? (g = d, d = null) : g = d.sibling;
						var _ = p(i, d, s[h], c);
						if (_ === null) {
							d === null && (d = g);
							break;
						}
						e && d && _.alternate === null && t(i, d), a = o(_, a, h), u === null ? l = _ : u.sibling = _, u = _, d = g;
					}
					if (h === s.length) return n(i, d), P && Tl(i, h), l;
					if (d === null) {
						for (; h < s.length; h++) (d = f(i, s[h], c)) !== null && (a = o(d, a, h), u === null ? l = d : u.sibling = d, u = d);
						return P && Tl(i, h), l;
					}
					for (d = r(d); h < s.length; h++) (g = m(d, i, h, s[h], c)) !== null && (e && (_ = g.alternate) !== null && d.delete(_.key === null ? h : _.key), a = o(g, a, h), u === null ? l = g : u.sibling = g, u = g);
					return e && d.forEach(function(e) {
						return t(i, e);
					}), P && Tl(i, h), l;
				}(c, l, u, d);
				if (be(u)) {
					if (typeof (g = be(u)) != "function") throw Error(i(150));
					return u = g.call(u), function(a, s, c, l) {
						if (c == null) throw Error(i(151));
						for (var u = null, d = null, h = s, g = s = 0, _ = null, v = c.next(); h !== null && !v.done; g++, v = c.next()) {
							h.index > g ? (_ = h, h = null) : _ = h.sibling;
							var y = p(a, h, v.value, l);
							if (y === null) {
								h === null && (h = _);
								break;
							}
							e && h && y.alternate === null && t(a, h), s = o(y, s, g), d === null ? u = y : d.sibling = y, d = y, h = _;
						}
						if (v.done) return n(a, h), P && Tl(a, g), u;
						if (h === null) {
							for (; !v.done; g++, v = c.next()) (v = f(a, v.value, l)) !== null && (s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
							return P && Tl(a, g), u;
						}
						for (h = r(h); !v.done; g++, v = c.next()) (v = m(h, a, g, v.value, l)) !== null && (e && (_ = v.alternate) !== null && h.delete(_.key === null ? g : _.key), s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
						return e && h.forEach(function(e) {
							return t(a, e);
						}), P && Tl(a, g), u;
					}(c, l, u, d);
				}
				if (typeof u.then == "function") return h(c, l, rf(u), d);
				if (u.$$typeof === ce) return h(c, l, Tu(c, u), d);
				of(c, u);
			}
			return typeof u == "string" && u !== "" || typeof u == "number" || typeof u == "bigint" ? (u = "" + u, l !== null && l.tag === 6 ? (n(c, l.sibling), d = a(l, u)) : (n(c, l), d = dl(u, c.mode, d)), d.return = c, c = d, s(c)) : n(c, l);
		}
		return function(e, t, n, r) {
			try {
				nf = 0;
				var i = h(e, t, n, r);
				return tf = null, i;
			} catch (t) {
				if (t === vd || t === bd) throw t;
				var a = al(29, t, null, e.mode);
				return a.lanes = r, a.return = e, a;
			}
		};
	}
	var cf = sf(!0), lf = sf(!1), uf = !1;
	function df(e) {
		e.updateQueue = {
			baseState: e.memoizedState,
			firstBaseUpdate: null,
			lastBaseUpdate: null,
			shared: {
				pending: null,
				lanes: 0,
				hiddenCallbacks: null
			},
			callbacks: null
		};
	}
	function ff(e, t) {
		e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
			baseState: e.baseState,
			firstBaseUpdate: e.firstBaseUpdate,
			lastBaseUpdate: e.lastBaseUpdate,
			shared: e.shared,
			callbacks: null
		});
	}
	function pf(e) {
		return {
			lane: e,
			tag: 0,
			payload: null,
			callback: null,
			next: null
		};
	}
	function mf(e, t, n) {
		var r = e.updateQueue;
		if (r === null) return null;
		if (r = r.shared, G & 2) {
			var i = r.pending;
			return i === null ? t.next = t : (t.next = i.next, i.next = t), r.pending = t, t = nl(e), tl(e, null, n), t;
		}
		return Tc(e, r, t, n), nl(e);
	}
	function hf(e, t, n) {
		if ((t = t.updateQueue) !== null && (t = t.shared, n & 4194048)) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, Sn(e, n);
		}
	}
	function gf(e, t) {
		var n = e.updateQueue, r = e.alternate;
		if (r !== null && (r = r.updateQueue, n === r)) {
			var i = null, a = null;
			if ((n = n.firstBaseUpdate) !== null) {
				do {
					var o = {
						lane: n.lane,
						tag: n.tag,
						payload: n.payload,
						callback: null,
						next: null
					};
					a === null ? i = a = o : a = a.next = o, n = n.next;
				} while (n !== null);
				a === null ? i = a = t : a = a.next = t;
			} else i = a = t;
			n = {
				baseState: r.baseState,
				firstBaseUpdate: i,
				lastBaseUpdate: a,
				shared: r.shared,
				callbacks: r.callbacks
			}, e.updateQueue = n;
		} else (e = n.lastBaseUpdate) === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
	}
	var _f = !1;
	function vf() {
		if (_f) {
			var e = ud;
			if (e !== null) throw e;
		}
	}
	function yf(e, t, n, r) {
		_f = !1;
		var i = e.updateQueue;
		uf = !1;
		var a = i.firstBaseUpdate, o = i.lastBaseUpdate, s = i.shared.pending;
		if (s !== null) {
			i.shared.pending = null;
			var c = s, l = c.next;
			c.next = null, o === null ? a = l : o.next = l, o = c;
			var u = e.alternate;
			u !== null && (u = u.updateQueue, (s = u.lastBaseUpdate) !== o && (s === null ? u.firstBaseUpdate = l : s.next = l, u.lastBaseUpdate = c));
		}
		if (a !== null) {
			var d = i.baseState;
			o = 0, u = l = c = null, s = a;
			do {
				var f = s.lane & -536870913, p = f !== s.lane;
				if (p ? (J & f) === f : (r & f) === f) {
					f !== 0 && f === ld && (_f = !0), u !== null && (u = u.next = {
						lane: 0,
						tag: s.tag,
						payload: s.payload,
						callback: null,
						next: null
					});
					e: {
						var m = e, h = s;
						f = t;
						var g = n;
						switch (h.tag) {
							case 1:
								if (typeof (m = h.payload) == "function") {
									d = m.call(g, d, f);
									break e;
								}
								d = m;
								break e;
							case 3: m.flags = m.flags & -65537 | 128;
							case 0:
								if (m = h.payload, (f = typeof m == "function" ? m.call(g, d, f) : m) == null) break e;
								d = C({}, d, f);
								break e;
							case 2: uf = !0;
						}
					}
					(f = s.callback) !== null && (e.flags |= 64, p && (e.flags |= 8192), (p = i.callbacks) === null ? i.callbacks = [f] : p.push(f));
				} else p = {
					lane: f,
					tag: s.tag,
					payload: s.payload,
					callback: s.callback,
					next: null
				}, u === null ? (l = u = p, c = d) : u = u.next = p, o |= f;
				if ((s = s.next) === null) {
					if ((s = i.shared.pending) === null) break;
					p = s, s = p.next, p.next = null, i.lastBaseUpdate = p, i.shared.pending = null;
				}
			} while (1);
			u === null && (c = d), i.baseState = c, i.firstBaseUpdate = l, i.lastBaseUpdate = u, a === null && (i.shared.lanes = 0), xy |= o, e.lanes = o, e.memoizedState = d;
		}
	}
	function bf(e, t) {
		if (typeof e != "function") throw Error(i(191, e));
		e.call(t);
	}
	function xf(e, t) {
		var n = e.callbacks;
		if (n !== null) for (e.callbacks = null, e = 0; e < n.length; e++) bf(n[e], t);
	}
	var Sf = et(null), Cf = et(0);
	function wf(e, t) {
		e = yy, O(Cf, e), O(Sf, t), yy = e | t.baseLanes;
	}
	function Tf() {
		O(Cf, yy), O(Sf, Sf.current);
	}
	function Ef() {
		yy = Cf.current, tt(Sf), tt(Cf);
	}
	var ep = et(null), tp = null;
	function np(e) {
		var t = e.alternate;
		O(sp, sp.current & 1), O(ep, e), tp === null && (t === null || Sf.current !== null || t.memoizedState !== null) && (tp = e);
	}
	function rp(e) {
		O(sp, sp.current), O(ep, e), tp === null && (tp = e);
	}
	function ip(e) {
		e.tag === 22 ? (O(sp, sp.current), O(ep, e), tp === null && (tp = e)) : ap();
	}
	function ap() {
		O(sp, sp.current), O(ep, ep.current);
	}
	function op(e) {
		tt(ep), tp === e && (tp = null), tt(sp);
	}
	var sp = et(0);
	function cp(e, t) {
		O(ep, ep.current), O(sp, t);
	}
	function lp(e) {
		tt(sp), tt(ep), tp === e && (tp = null);
	}
	function up(e) {
		for (var t = e; t !== null;) {
			if (t.tag === 13) {
				var n = t.memoizedState;
				if (n !== null && ((n = n.dehydrated) === null || l8(n) || u8(n))) return t;
			} else if (t.tag === 19 && t.memoizedProps.revealOrder !== "independent") {
				if (t.flags & 128) return t;
			} else if (t.child !== null) {
				t.child.return = t, t = t.child;
				continue;
			}
			if (t === e) break;
			for (; t.sibling === null;) {
				if (t.return === null || t.return === e) return null;
				t = t.return;
			}
			t.sibling.return = t.return, t = t.sibling;
		}
		return null;
	}
	var dp = 0, I = null, L = null, fp = null, pp = !1, mp = !1, R = !1, hp = 0, gp = 0, _p = null, vp = 0;
	function z() {
		throw Error(i(321));
	}
	function yp(e, t) {
		if (t === null) return !1;
		for (var n = 0; n < t.length && n < e.length; n++) if (!ms(e[n], t[n])) return !1;
		return !0;
	}
	function bp(e, t, n, r, i, a) {
		return dp = a, I = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, E.H = e === null || e.memoizedState === null ? sg : cg, R = !1, a = n(r, i), R = !1, mp && (a = Sp(t, n, r, i)), xp(e), a;
	}
	function xp(e) {
		E.H = og;
		var t = L !== null && L.next !== null;
		if (dp = 0, fp = L = I = null, pp = !1, gp = 0, _p = null, t) throw Error(i(300));
		e === null || Tg || (e = e.dependencies) !== null && Su(e) && (Tg = !0);
	}
	function Sp(e, t, n, r) {
		I = e;
		var a = 0;
		do {
			if (mp && (_p = null), gp = 0, mp = !1, 25 <= a) throw Error(i(301));
			if (a += 1, fp = L = null, e.updateQueue != null) {
				var o = e.updateQueue;
				o.lastEffect = null, o.events = null, o.stores = null, o.memoCache != null && (o.memoCache.index = 0);
			}
			E.H = lg, o = t(n, r);
		} while (mp);
		return o;
	}
	function Cp() {
		var e = E.H, t = e.useState()[0];
		return t = typeof t.then == "function" ? nm(t) : t, e = e.useState()[0], (L === null ? null : L.memoizedState) !== e && (I.flags |= 1024), t;
	}
	function wp() {
		var e = hp !== 0;
		return hp = 0, e;
	}
	function Tp(e, t, n) {
		t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
	}
	function Ep(e) {
		if (pp) {
			for (e = e.memoizedState; e !== null;) {
				var t = e.queue;
				t !== null && (t.pending = null), e = e.next;
			}
			pp = !1;
		}
		dp = 0, fp = L = I = null, mp = !1, gp = hp = 0, _p = null;
	}
	function em() {
		var e = {
			memoizedState: null,
			baseState: null,
			baseQueue: null,
			queue: null,
			next: null
		};
		return fp === null ? I.memoizedState = fp = e : fp = fp.next = e, fp;
	}
	function B() {
		if (L === null) {
			var e = I.alternate;
			e = e === null ? null : e.memoizedState;
		} else e = L.next;
		var t = fp === null ? I.memoizedState : fp.next;
		if (t !== null) fp = t, L = e;
		else {
			if (e === null) throw I.alternate === null ? Error(i(467)) : Error(i(310));
			L = e, e = {
				memoizedState: L.memoizedState,
				baseState: L.baseState,
				baseQueue: L.baseQueue,
				queue: L.queue,
				next: null
			}, fp === null ? I.memoizedState = fp = e : fp = fp.next = e;
		}
		return fp;
	}
	function tm() {
		return {
			lastEffect: null,
			events: null,
			stores: null,
			memoCache: null
		};
	}
	function nm(e) {
		var t = gp;
		return gp += 1, _p === null && (_p = []), e = Cd(_p, e, t), t = I, (fp === null ? t.memoizedState : fp.next) === null && (t = t.alternate, E.H = t === null || t.memoizedState === null ? sg : cg), e;
	}
	function rm(e) {
		if (typeof e == "object" && e) {
			if (typeof e.then == "function") return nm(e);
			if (e.$$typeof === ve) return;
			if (e.$$typeof === ce) return wu(e);
		}
		throw Error(i(438, String(e)));
	}
	function im(e) {
		var t = null, n = I.updateQueue;
		if (n !== null && (t = n.memoCache), t == null) {
			var r = I.alternate;
			r !== null && (r = r.updateQueue) !== null && (r = r.memoCache) != null && (t = {
				data: r.data.map(function(e) {
					return e.slice();
				}),
				index: 0
			});
		}
		if (t ??= {
			data: [],
			index: 0
		}, n === null && (n = tm(), I.updateQueue = n), n.memoCache = t, (n = t.data[t.index]) === void 0) for (n = t.data[t.index] = Array(e), r = 0; r < e; r++) n[r] = ge;
		return t.index++, n;
	}
	function am(e, t) {
		return typeof t == "function" ? t(e) : t;
	}
	function om(e) {
		return sm(B(), L, e);
	}
	function sm(e, t, n) {
		var r = e.queue;
		if (r === null) throw Error(i(311));
		r.lastRenderedReducer = n;
		var a = e.baseQueue, o = r.pending;
		if (o !== null) {
			if (a !== null) {
				var s = a.next;
				a.next = o.next, o.next = s;
			}
			t.baseQueue = a = o, r.pending = null;
		}
		if (o = e.baseState, a === null) e.memoizedState = o;
		else {
			t = a.next;
			var c = s = null, l = null, u = t, d = !1;
			do {
				var f = u.lane & -536870913;
				if (f === u.lane ? (dp & f) === f : (J & f) === f) {
					var p = u.revertLane;
					if (p === 0) l !== null && (l = l.next = {
						lane: 0,
						revertLane: 0,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}), f === ld && (d = !0);
					else if ((dp & p) === p) {
						u = u.next, p === ld && (d = !0);
						continue;
					} else f = {
						lane: 0,
						revertLane: u.revertLane,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}, l === null ? (c = l = f, s = o) : l = l.next = f, I.lanes |= p, xy |= p;
					f = u.action, R && n(o, f), o = u.hasEagerState ? u.eagerState : n(o, f);
				} else p = {
					lane: f,
					revertLane: u.revertLane,
					gesture: u.gesture,
					action: u.action,
					hasEagerState: u.hasEagerState,
					eagerState: u.eagerState,
					next: null
				}, l === null ? (c = l = p, s = o) : l = l.next = p, I.lanes |= f, xy |= f;
				u = u.next;
			} while (u !== null && u !== t);
			if (l === null ? s = o : l.next = c, !ms(o, e.memoizedState) && (Tg = !0, d && (n = ud) !== null)) throw n;
			e.memoizedState = o, e.baseState = s, e.baseQueue = l, r.lastRenderedState = o;
		}
		return a === null && (r.lanes = 0), [e.memoizedState, r.dispatch];
	}
	function cm(e) {
		var t = B(), n = t.queue;
		if (n === null) throw Error(i(311));
		n.lastRenderedReducer = e;
		var r = n.dispatch, a = n.pending, o = t.memoizedState;
		if (a !== null) {
			n.pending = null;
			var s = a = a.next;
			do
				o = e(o, s.action), s = s.next;
			while (s !== a);
			ms(o, t.memoizedState) || (Tg = !0), t.memoizedState = o, t.baseQueue === null && (t.baseState = o), n.lastRenderedState = o;
		}
		return [o, r];
	}
	function lm(e, t, n) {
		var r = I, a = B(), o = P;
		if (o) {
			if (n === void 0) throw Error(i(407));
			n = n();
		} else n = t();
		var s = !ms((L || a).memoizedState, n);
		if (s && (a.memoizedState = n, Tg = !0), a = a.queue, sh(fm.bind(null, r, a, e), [e]), e = a.getSnapshot !== t || s || fp !== null && !!(fp.memoizedState.tag & 1), nh(e ? 9 : 8, { destroy: void 0 }, dm.bind(null, r, a, n, t), null), e) {
			if (r.flags |= 2048, K === null) throw Error(i(349));
			o || dp & 127 || um(r, t, n);
		}
		return n;
	}
	function um(e, t, n) {
		e.flags |= 16384, e = {
			getSnapshot: t,
			value: n
		}, (t = I.updateQueue) === null ? (t = tm(), I.updateQueue = t, t.stores = [e]) : (n = t.stores) === null ? t.stores = [e] : n.push(e);
	}
	function dm(e, t, n, r) {
		t.value = n, t.getSnapshot = r, pm(t) && mm(e);
	}
	function fm(e, t, n) {
		return n(function() {
			pm(t) && mm(e);
		});
	}
	function pm(e) {
		var t = e.getSnapshot;
		e = e.value;
		try {
			var n = t();
			return !ms(e, n);
		} catch {
			return !0;
		}
	}
	function mm(e) {
		var t = el(e, 2);
		t !== null && x2(t, e, 2);
	}
	function hm(e) {
		var t = em();
		if (typeof e == "function") {
			var n = e;
			if (e = n(), R) {
				sn(!0);
				try {
					n();
				} finally {
					sn(!1);
				}
			}
		}
		return t.memoizedState = t.baseState = e, t.queue = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: am,
			lastRenderedState: e
		}, t;
	}
	function gm(e, t, n, r) {
		return e.baseState = n, sm(e, L, typeof r == "function" ? r : am);
	}
	function _m(e, t, n, r, a) {
		if (rg(e)) throw Error(i(485));
		if ((e = t.action) !== null) {
			var o = {
				payload: a,
				action: e,
				next: null,
				isTransition: !0,
				status: "pending",
				value: null,
				reason: null,
				listeners: [],
				then: function(e) {
					o.listeners.push(e);
				}
			};
			E.T === null ? o.isTransition = !1 : n(!0), r(o), (n = t.pending) === null ? (o.next = t.pending = o, vm(t, o)) : (o.next = n.next, t.pending = n.next = o);
		}
	}
	function vm(e, t) {
		var n = t.action, r = t.payload, i = e.state;
		if (t.isTransition) {
			var a = E.T, o = {};
			o.types = a === null ? null : a.types, E.T = o;
			try {
				var s = n(i, r), c = E.S;
				c !== null && c(o, s), ym(e, t, s);
			} catch (n) {
				xm(e, t, n);
			} finally {
				a !== null && o.types !== null && (a.types = o.types), E.T = a;
			}
		} else try {
			a = n(i, r), ym(e, t, a);
		} catch (n) {
			xm(e, t, n);
		}
	}
	function ym(e, t, n) {
		typeof n == "object" && n && typeof n.then == "function" ? n.then(function(n) {
			bm(e, t, n);
		}, function(n) {
			return xm(e, t, n);
		}) : bm(e, t, n);
	}
	function bm(e, t, n) {
		t.status = "fulfilled", t.value = n, Sm(t), e.state = n, (t = e.pending) !== null && ((n = t.next) === t ? e.pending = null : (n = n.next, t.next = n, vm(e, n)));
	}
	function xm(e, t, n) {
		var r = e.pending;
		if (e.pending = null, r !== null) {
			r = r.next;
			do
				t.status = "rejected", t.reason = n, Sm(t), t = t.next;
			while (t !== r);
		}
		e.action = null;
	}
	function Sm(e) {
		e = e.listeners;
		for (var t = 0; t < e.length; t++) (0, e[t])();
	}
	function Cm(e, t) {
		return t;
	}
	function wm(e, t) {
		if (P) {
			var n = K.formState;
			if (n !== null) {
				e: {
					var r = I;
					if (P) {
						if (N) {
							t: {
								for (var i = N, a = au; i.nodeType !== 8;) if (!a || (i = f8(i.nextSibling)) === null) {
									i = null;
									break t;
								}
								a = i.data, i = a === "F!" || a === "F" ? i : null;
							}
							if (i) {
								N = f8(i.nextSibling), r = i.data === "F!";
								break e;
							}
						}
						su(r);
					}
					r = !1;
				}
				r && (t = n[0]);
			}
		}
		return n = em(), n.memoizedState = n.baseState = t, r = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: Cm,
			lastRenderedState: t
		}, n.queue = r, n = eg.bind(null, I, r), r.dispatch = n, r = hm(!1), a = ng.bind(null, I, !1, r.queue), r = em(), i = {
			state: t,
			dispatch: null,
			action: e,
			pending: null
		}, r.queue = i, n = _m.bind(null, I, i, a, n), i.dispatch = n, r.memoizedState = e, [
			t,
			n,
			!1
		];
	}
	function Tm(e) {
		return Em(B(), L, e);
	}
	function Em(e, t, n) {
		if (t = sm(e, t, Cm)[0], e = om(am)[0], typeof t == "object" && t && typeof t.then == "function") try {
			var r = nm(t);
		} catch (e) {
			throw e === vd ? bd : e;
		}
		else r = t;
		t = B();
		var i = t.queue, a = i.dispatch;
		return n !== t.memoizedState && (I.flags |= 2048, nh(9, { destroy: void 0 }, eh.bind(null, i, n), null)), [
			r,
			a,
			e
		];
	}
	function eh(e, t) {
		e.action = t;
	}
	function th(e) {
		var t = B(), n = L;
		if (n !== null) return Em(t, n, e);
		B(), t = t.memoizedState, n = B();
		var r = n.queue.dispatch;
		return n.memoizedState = e, [
			t,
			r,
			!1
		];
	}
	function nh(e, t, n, r) {
		return e = {
			tag: e,
			create: n,
			deps: r,
			inst: t,
			next: null
		}, (t = I.updateQueue) === null && (t = tm(), I.updateQueue = t), (n = t.lastEffect) === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e), e;
	}
	function rh() {
		return B().memoizedState;
	}
	function ih(e, t, n, r) {
		var i = em();
		I.flags |= e, i.memoizedState = nh(1 | t, { destroy: void 0 }, n, r === void 0 ? null : r);
	}
	function ah(e, t, n, r) {
		var i = B();
		r = r === void 0 ? null : r;
		var a = i.memoizedState.inst;
		L !== null && r !== null && yp(r, L.memoizedState.deps) ? i.memoizedState = nh(t, a, n, r) : (I.flags |= e, i.memoizedState = nh(1 | t, a, n, r));
	}
	function oh(e, t) {
		ih(8390656, 8, e, t);
	}
	function sh(e, t) {
		ah(2048, 8, e, t);
	}
	function ch(e) {
		var t = B().memoizedState;
		return function(e) {
			I.flags |= 4;
			var t = I.updateQueue;
			if (t === null) t = tm(), I.updateQueue = t, t.events = [e];
			else {
				var n = t.events;
				n === null ? t.events = [e] : n.push(e);
			}
		}({
			ref: t,
			nextImpl: e
		}), function() {
			if (G & 2) throw Error(i(440));
			return t.impl.apply(void 0, arguments);
		};
	}
	function lh(e, t) {
		return ah(4, 2, e, t);
	}
	function V(e, t) {
		return ah(4, 4, e, t);
	}
	function uh(e, t) {
		if (typeof t == "function") {
			e = e();
			var n = t(e);
			return function() {
				typeof n == "function" ? n() : t(null);
			};
		}
		if (t != null) return e = e(), t.current = e, function() {
			t.current = null;
		};
	}
	function dh(e, t, n) {
		n = n == null ? null : n.concat([e]), ah(4, 4, uh.bind(null, t, e), n);
	}
	function fh() {}
	function ph(e, t) {
		var n = B();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		return t !== null && yp(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
	}
	function mh(e, t) {
		var n = B();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		if (t !== null && yp(t, r[1])) return r[0];
		if (r = e(), R) {
			sn(!0);
			try {
				e();
			} finally {
				sn(!1);
			}
		}
		return n.memoizedState = [r, t], r;
	}
	function hh(e, t, n) {
		return n === void 0 || dp & 0x40000000 && !(J & 261930) ? e.memoizedState = t : (e.memoizedState = n, e = y2(), I.lanes |= e, xy |= e, n);
	}
	function gh(e, t, n, r) {
		return ms(n, t) ? n : Sf.current === null ? !(dp & 106) || dp & 0x40000000 && !(J & 261930) ? (Tg = !0, e.memoizedState = n) : (e = y2(), I.lanes |= e, xy |= e, t) : (e = hh(e, n, r), ms(e, t) || (Tg = !0), e);
	}
	function _h(e, t, n, r, i) {
		var a = D.p;
		D.p = a !== 0 && 8 > a ? a : 8;
		var o = E.T, s = {};
		s.types = o === null ? null : o.types, E.T = s, ng(e, !1, t, n);
		try {
			var c = i(), l = E.S;
			l !== null && l(s, c), typeof c == "object" && c && typeof c.then == "function" ? tg(e, t, fd(c, r), v2(e)) : tg(e, t, r, v2(e));
		} catch (n) {
			tg(e, t, {
				then: function() {},
				status: "rejected",
				reason: n
			}, v2());
		} finally {
			D.p = a, o !== null && s.types !== null && (o.types = s.types), E.T = o;
		}
	}
	function vh() {}
	function yh(e, t, n, r) {
		if (e.tag !== 5) throw Error(i(476));
		_h(e, bh(e).queue, t, we, n === null ? vh : function() {
			return xh(e), n(r);
		});
	}
	function bh(e) {
		var t = e.memoizedState;
		if (t !== null) return t;
		t = {
			memoizedState: we,
			baseState: we,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: am,
				lastRenderedState: we
			},
			next: null
		};
		var n = {};
		return t.next = {
			memoizedState: n,
			baseState: n,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: am,
				lastRenderedState: n
			},
			next: null
		}, e.memoizedState = t, (e = e.alternate) !== null && (e.memoizedState = t), t;
	}
	function xh(e) {
		var t = bh(e);
		t.next === null && (t = e.alternate.memoizedState), tg(e, t.next.queue, {}, v2());
	}
	function Sh() {
		return wu(wx);
	}
	function Ch() {
		return B().memoizedState;
	}
	function wh() {
		return B().memoizedState;
	}
	function Th(e) {
		for (var t = e.return; t !== null;) {
			switch (t.tag) {
				case 24:
				case 3:
					var n = v2();
					e = pf(n);
					var r = mf(t, e, n);
					r !== null && (x2(r, t, n), hf(r, t, n)), t = { cache: rd() }, e.payload = t;
					return;
			}
			t = t.return;
		}
	}
	function Eh(e, t, n) {
		var r = v2();
		n = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, rg(e) ? ig(t, n) : (n = Ec(e, t, n, r)) !== null && (x2(n, e, r), ag(n, t, r));
	}
	function eg(e, t, n) {
		tg(e, t, n, v2());
	}
	function tg(e, t, n, r) {
		var i = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (rg(e)) ig(t, i);
		else {
			var a = e.alternate;
			if (e.lanes === 0 && (a === null || a.lanes === 0) && (a = t.lastRenderedReducer) !== null) try {
				var o = t.lastRenderedState, s = a(o, n);
				if (i.hasEagerState = !0, i.eagerState = s, ms(s, o)) return Tc(e, t, i, 0), K === null && wc(), !1;
			} catch {}
			if ((n = Ec(e, t, i, r)) !== null) return x2(n, e, r), ag(n, t, r), !0;
		}
		return !1;
	}
	function ng(e, t, n, r) {
		if (r = {
			lane: 2,
			revertLane: g3(),
			gesture: null,
			action: r,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, rg(e)) {
			if (t) throw Error(i(479));
		} else (t = Ec(e, n, r, 2)) !== null && x2(t, e, 2);
	}
	function rg(e) {
		var t = e.alternate;
		return e === I || t !== null && t === I;
	}
	function ig(e, t) {
		mp = pp = !0;
		var n = e.pending;
		n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
	}
	function ag(e, t, n) {
		if (n & 4194048) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, Sn(e, n);
		}
	}
	var og = {
		readContext: wu,
		use: rm,
		useCallback: z,
		useContext: z,
		useEffect: z,
		useImperativeHandle: z,
		useLayoutEffect: z,
		useInsertionEffect: z,
		useMemo: z,
		useReducer: z,
		useRef: z,
		useState: z,
		useDebugValue: z,
		useDeferredValue: z,
		useTransition: z,
		useSyncExternalStore: z,
		useId: z,
		useHostTransitionStatus: z,
		useFormState: z,
		useActionState: z,
		useOptimistic: z,
		useMemoCache: z,
		useCacheRefresh: z,
		useEffectEvent: z
	}, sg = {
		readContext: wu,
		use: rm,
		useCallback: function(e, t) {
			return em().memoizedState = [e, t === void 0 ? null : t], e;
		},
		useContext: wu,
		useEffect: oh,
		useImperativeHandle: function(e, t, n) {
			n = n == null ? null : n.concat([e]), ih(4194308, 4, uh.bind(null, t, e), n);
		},
		useLayoutEffect: function(e, t) {
			return ih(4194308, 4, e, t);
		},
		useInsertionEffect: function(e, t) {
			ih(4, 2, e, t);
		},
		useMemo: function(e, t) {
			var n = em();
			t = t === void 0 ? null : t;
			var r = e();
			if (R) {
				sn(!0);
				try {
					e();
				} finally {
					sn(!1);
				}
			}
			return n.memoizedState = [r, t], r;
		},
		useReducer: function(e, t, n) {
			var r = em();
			if (n !== void 0) {
				var i = n(t);
				if (R) {
					sn(!0);
					try {
						n(t);
					} finally {
						sn(!1);
					}
				}
			} else i = t;
			return r.memoizedState = r.baseState = i, e = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: e,
				lastRenderedState: i
			}, r.queue = e, e = e.dispatch = Eh.bind(null, I, e), [r.memoizedState, e];
		},
		useRef: function(e) {
			var t = em();
			return e = { current: e }, t.memoizedState = e;
		},
		useState: function(e) {
			e = hm(e);
			var t = e.queue, n = eg.bind(null, I, t);
			return t.dispatch = n, [e.memoizedState, n];
		},
		useDebugValue: fh,
		useDeferredValue: function(e, t) {
			return hh(em(), e, t);
		},
		useTransition: function() {
			var e = hm(!1);
			return e = _h.bind(null, I, e.queue, !0, !1), em().memoizedState = e, [!1, e];
		},
		useSyncExternalStore: function(e, t, n) {
			var r = I, a = em();
			if (P) {
				if (n === void 0) throw Error(i(407));
				n = n();
			} else {
				if (n = t(), K === null) throw Error(i(349));
				J & 127 || um(r, t, n);
			}
			a.memoizedState = n;
			var o = {
				value: n,
				getSnapshot: t
			};
			return a.queue = o, oh(fm.bind(null, r, o, e), [e]), r.flags |= 2048, nh(9, { destroy: void 0 }, dm.bind(null, r, o, n, t), null), n;
		},
		useId: function() {
			var e = em(), t = K.identifierPrefix;
			if (P) {
				var n = wl, r = Cl;
				n = (r & ~(1 << 32 - cn(r) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = hp++, 0 < n && (t += "H" + n.toString(32)), t += "_";
			} else n = vp++, t = "_" + t + "r_" + n.toString(32) + "_";
			return e.memoizedState = t;
		},
		useHostTransitionStatus: Sh,
		useFormState: wm,
		useActionState: wm,
		useOptimistic: function(e) {
			var t = em();
			t.memoizedState = t.baseState = e;
			var n = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: null,
				lastRenderedState: null
			};
			return t.queue = n, t = ng.bind(null, I, !0, n), n.dispatch = t, [e, t];
		},
		useMemoCache: im,
		useCacheRefresh: function() {
			return em().memoizedState = Th.bind(null, I);
		},
		useEffectEvent: function(e) {
			var t = em(), n = { impl: e };
			return t.memoizedState = n, function() {
				if (G & 2) throw Error(i(440));
				return n.impl.apply(void 0, arguments);
			};
		}
	}, cg = {
		readContext: wu,
		use: rm,
		useCallback: ph,
		useContext: wu,
		useEffect: sh,
		useImperativeHandle: dh,
		useInsertionEffect: lh,
		useLayoutEffect: V,
		useMemo: mh,
		useReducer: om,
		useRef: rh,
		useState: function() {
			return om(am);
		},
		useDebugValue: fh,
		useDeferredValue: function(e, t) {
			return gh(B(), L.memoizedState, e, t);
		},
		useTransition: function() {
			var e = om(am)[0], t = B().memoizedState;
			return [typeof e == "boolean" ? e : nm(e), t];
		},
		useSyncExternalStore: lm,
		useId: Ch,
		useHostTransitionStatus: Sh,
		useFormState: Tm,
		useActionState: Tm,
		useOptimistic: function(e, t) {
			return gm(B(), L, e, t);
		},
		useMemoCache: im,
		useCacheRefresh: wh,
		useEffectEvent: ch
	}, lg = {
		readContext: wu,
		use: rm,
		useCallback: ph,
		useContext: wu,
		useEffect: sh,
		useImperativeHandle: dh,
		useInsertionEffect: lh,
		useLayoutEffect: V,
		useMemo: mh,
		useReducer: cm,
		useRef: rh,
		useState: function() {
			return cm(am);
		},
		useDebugValue: fh,
		useDeferredValue: function(e, t) {
			var n = B();
			return L === null ? hh(n, e, t) : gh(n, L.memoizedState, e, t);
		},
		useTransition: function() {
			var e = cm(am)[0], t = B().memoizedState;
			return [typeof e == "boolean" ? e : nm(e), t];
		},
		useSyncExternalStore: lm,
		useId: Ch,
		useHostTransitionStatus: Sh,
		useFormState: th,
		useActionState: th,
		useOptimistic: function(e, t) {
			var n = B();
			return L === null ? (n.baseState = e, [e, n.queue.dispatch]) : gm(n, L, e, t);
		},
		useMemoCache: im,
		useCacheRefresh: wh,
		useEffectEvent: ch
	};
	function ug(e, t, n, r) {
		t = e.memoizedState, n = n(r, t), n = n == null ? t : C({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
	}
	var dg = {
		enqueueSetState: function(e, t, n) {
			e = e._reactInternals;
			var r = v2(), i = pf(r);
			i.payload = t, n != null && (i.callback = n), (t = mf(e, i, r)) !== null && (x2(t, e, r), hf(t, e, r));
		},
		enqueueReplaceState: function(e, t, n) {
			e = e._reactInternals;
			var r = v2(), i = pf(r);
			i.tag = 1, i.payload = t, n != null && (i.callback = n), (t = mf(e, i, r)) !== null && (x2(t, e, r), hf(t, e, r));
		},
		enqueueForceUpdate: function(e, t) {
			e = e._reactInternals;
			var n = v2(), r = pf(n);
			r.tag = 2, t != null && (r.callback = t), (t = mf(e, r, n)) !== null && (x2(t, e, n), hf(t, e, n));
		}
	};
	function fg(e, t, n, r, i, a, o) {
		return typeof (e = e.stateNode).shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, a, o) : t.prototype && t.prototype.isPureReactComponent ? !hs(n, r) || !hs(i, a) : !0;
	}
	function pg(e, t, n, r) {
		e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && dg.enqueueReplaceState(t, t.state, null);
	}
	function mg(e, t) {
		var n = t;
		if ("ref" in t) for (var r in n = {}, t) r !== "ref" && (n[r] = t[r]);
		if (e = e.defaultProps) for (var i in n === t && (n = C({}, n)), e) n[i] === void 0 && (n[i] = e[i]);
		return n;
	}
	function hg(e) {
		bc(e);
	}
	function gg(e) {
		console.error(e);
	}
	function _g(e) {
		bc(e);
	}
	function vg(e, t) {
		try {
			(0, e.onUncaughtError)(t.value, { componentStack: t.stack });
		} catch (e) {
			setTimeout(function() {
				throw e;
			});
		}
	}
	function yg(e, t, n) {
		try {
			(0, e.onCaughtError)(n.value, {
				componentStack: n.stack,
				errorBoundary: t.tag === 1 ? t.stateNode : null
			});
		} catch (e) {
			setTimeout(function() {
				throw e;
			});
		}
	}
	function bg(e, t, n) {
		return n = pf(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
			vg(e, t);
		}, n;
	}
	function xg(e) {
		return e = pf(e), e.tag = 3, e;
	}
	function Sg(e, t, n, r) {
		var i = n.type.getDerivedStateFromError;
		if (typeof i == "function") {
			var a = r.value;
			e.payload = function() {
				return i(a);
			}, e.callback = function() {
				yg(t, n, r);
			};
		}
		var o = n.stateNode;
		o !== null && typeof o.componentDidCatch == "function" && (e.callback = function() {
			yg(t, n, r), typeof i != "function" && (o2 === null ? o2 = /* @__PURE__ */ new Set([this]) : o2.add(this));
			var e = r.stack;
			this.componentDidCatch(r.value, { componentStack: e === null ? "" : e });
		});
	}
	function Cg(e, t, n, r, a) {
		if (n.flags |= 32768, typeof r == "object" && r && typeof r.then == "function") {
			if ((t = n.alternate) !== null && xu(t, n, a, !0), (n = ep.current) !== null) {
				switch (n.tag) {
					case 31:
					case 13:
					case 19: return tp === null ? o4() : n.alternate === null && by === 0 && (by = 3), n.flags &= -257, n.flags |= 65536, n.lanes = a, r === xd ? n.flags |= 16384 : ((t = n.updateQueue) === null ? n.updateQueue = /* @__PURE__ */ new Set([r]) : t.add(r), T4(e, r, a)), !1;
					case 22: return n.flags |= 65536, r === xd ? n.flags |= 16384 : ((t = n.updateQueue) === null ? (t = {
						transitions: null,
						markerInstances: null,
						retryQueue: /* @__PURE__ */ new Set([r])
					}, n.updateQueue = t) : (n = t.retryQueue) === null ? t.retryQueue = /* @__PURE__ */ new Set([r]) : n.add(r), T4(e, r, a)), !1;
				}
				throw Error(i(435, n.tag));
			}
			return T4(e, r, a), o4(), !1;
		}
		if (P) return (t = ep.current) === null ? (r !== ou && (t = Error(i(423), { cause: r }), pu(hl(t, n))), e = e.current.alternate, e.flags |= 65536, a &= -a, e.lanes |= a, r = hl(r, n), a = bg(e.stateNode, r, a), gf(e, a), by !== 4 && (by = 2)) : (!(t.flags & 65536) && (t.flags |= 256), t.flags |= 65536, t.lanes = a, r !== ou && (e = Error(i(422), { cause: r }), pu(hl(e, n)))), !1;
		var o = Error(i(520), { cause: r });
		if (o = hl(o, n), Ey === null ? Ey = [o] : Ey.push(o), by !== 4 && (by = 2), t === null) return !0;
		r = hl(r, n), n = t;
		do {
			switch (n.tag) {
				case 3: return n.flags |= 65536, e = a & -a, n.lanes |= e, e = bg(n.stateNode, r, e), gf(n, e), !1;
				case 1:
					if (t = n.type, o = n.stateNode, !(n.flags & 128) && (typeof t.getDerivedStateFromError == "function" || o !== null && typeof o.componentDidCatch == "function" && (o2 === null || !o2.has(o)))) return n.flags |= 65536, a &= -a, n.lanes |= a, a = xg(a), Sg(a, e, n, r), gf(n, a), !1;
					break;
				case 22: if (n.memoizedState !== null) return n.flags |= 65536, !1;
			}
			n = n.return;
		} while (n !== null);
		return !1;
	}
	var wg = Error(i(461)), Tg = !1;
	function Eg(e, t, n, r) {
		t.child = e === null ? lf(t, null, n, r) : cf(t, e.child, n, r);
	}
	function e_(e, t, n, r, i) {
		n = n.render;
		var a = t.ref;
		if ("ref" in r) {
			var o = {};
			for (var s in r) s !== "ref" && (o[s] = r[s]);
		} else o = r;
		return Cu(t), r = bp(e, t, n, o, a, i), s = wp(), e !== null && !Tg ? (Tp(e, t, i), e1(e, t, i)) : (P && s && eu(t), t.flags |= 1, Eg(e, t, r, i), t.child);
	}
	function t_(e, t, n, r, i) {
		if (e === null) {
			var a = n.type;
			return typeof a == "function" && !ol(a) && a.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = a, n_(e, t, a, r, i)) : (e = ll(n.type, null, r, t, t.mode, i), e.ref = t.ref, e.return = t, t.child = e);
		}
		if (a = e.child, !t1(e, i)) {
			var o = a.memoizedProps;
			if (n = n.compare, n = n === null ? hs : n, n(o, r) && e.ref === t.ref) return e1(e, t, i);
		}
		return t.flags |= 1, e = sl(a, r), e.ref = t.ref, e.return = t, t.child = e;
	}
	function n_(e, t, n, r, i) {
		if (e !== null) {
			var a = e.memoizedProps;
			if (hs(a, r) && e.ref === t.ref) {
				if (Tg = !1, t.pendingProps = r = a, t1(e, i)) e.flags & 131072 && (Tg = !0);
				else return t.lanes = e.lanes, e1(e, t, i);
			}
		}
		return u_(e, t, n, r, i);
	}
	function r_(e, t, n, r) {
		var i = r.children, a = e === null ? null : e.memoizedState;
		if (e === null && t.stateNode === null && (t.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		}), r.mode === "hidden") {
			if (t.flags & 128) {
				if (a = a === null ? n : a.baseLanes | n, e !== null) {
					for (r = t.child = e.child, i = 0; r !== null;) i = i | r.lanes | r.childLanes, r = r.sibling;
					r = i & ~a;
				} else r = 0, t.child = null;
				return a_(e, t, a, n, r);
			}
			if (n & 536870912) t.memoizedState = {
				baseLanes: 0,
				cachePool: null
			}, e !== null && gd(t, a === null ? null : a.cachePool), a === null ? Tf() : wf(t, a), ip(t);
			else return r = t.lanes = 536870912, a_(e, t, a === null ? n : a.baseLanes | n, n, r);
		} else a === null ? (e !== null && gd(t, null), Tf(), ap()) : (gd(t, a.cachePool), wf(t, a), ap(), t.memoizedState = null);
		return Eg(e, t, i, n), t.child;
	}
	function i_(e, t) {
		return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		}), t.sibling;
	}
	function a_(e, t, n, r, i) {
		var a = hd();
		return a = a === null ? null : {
			parent: F._currentValue,
			pool: a
		}, t.memoizedState = {
			baseLanes: n,
			cachePool: a
		}, e !== null && gd(t, null), Tf(), ip(t), e !== null && xu(e, t, r, !0), t.childLanes = i, null;
	}
	function o_(e, t) {
		return t = y_({
			mode: t.mode,
			children: t.children
		}, e.mode), t.ref = e.ref, e.child = t, t.return = e, t;
	}
	function s_(e, t, n) {
		return cf(t, e.child, null, n), e = o_(t, t.pendingProps), e.flags |= 2, op(t), t.memoizedState = null, e;
	}
	function c_(e, t, n) {
		var r = t.pendingProps, a = !!(t.flags & 128);
		if (t.flags &= -129, e === null) {
			if (P) {
				if (r.mode === "hidden") return e = o_(t, r), t.lanes = 536870912, e.memoizedState = {
					baseLanes: 0,
					cachePool: null
				}, i_(null, e);
				if (rp(t), (e = N) ? (e = c8(e, au), (e = e !== null && e.data === "&" ? e : null) !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: Sl === null ? null : {
						id: Cl,
						overflow: wl
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = fl(e), n.return = t, t.child = n, ru = t, N = null)) : e = null, e === null) throw su(t);
				return t.lanes = 536870912, null;
			}
			return o_(t, r);
		}
		var o = e.memoizedState;
		if (o !== null) {
			var s = o.dehydrated;
			if (rp(t), a) {
				if (t.flags & 256) t.flags &= -257, t = s_(e, t, n);
				else if (t.memoizedState !== null) t.child = e.child, t.flags |= 128, t = null;
				else throw Error(i(558));
			} else if (Tg || xu(e, t, n, !1), a = (n & e.childLanes) !== 0, Tg || a) {
				if (Sf.current === null) {
					if ((r = K) !== null && (s = Cn(r, n)) !== 0 && s !== o.retryLane) throw o.retryLane = s, el(e, s), x2(r, e, s), wg;
					o4();
				}
				t = s_(e, t, n);
			} else e = o.treeContext, N = f8(s.nextSibling), ru = t, P = !0, iu = null, au = !1, e !== null && nu(t, e), t = o_(t, r), t.flags |= 0x8001000;
			return t;
		}
		return e = sl(e.child, {
			mode: r.mode,
			children: r.children
		}), e.ref = t.ref, t.child = e, e.return = t, e;
	}
	function l_(e, t) {
		var n = t.ref;
		if (n === null) e !== null && e.ref !== null && (t.flags |= 4194816);
		else {
			if (typeof n != "function" && typeof n != "object") throw Error(i(284));
			(e === null || e.ref !== n) && (t.flags |= 4194816);
		}
	}
	function u_(e, t, n, r, i) {
		return Cu(t), n = bp(e, t, n, r, void 0, i), r = wp(), e !== null && !Tg ? (Tp(e, t, i), e1(e, t, i)) : (P && r && eu(t), t.flags |= 1, Eg(e, t, n, i), t.child);
	}
	function d_(e, t, n, r, i, a) {
		return Cu(t), t.updateQueue = null, n = Sp(t, r, n, i), xp(e), r = wp(), e !== null && !Tg ? (Tp(e, t, a), e1(e, t, a)) : (P && r && eu(t), t.flags |= 1, Eg(e, t, n, a), t.child);
	}
	function f_(e, t, n, r, i) {
		if (Cu(t), t.stateNode === null) {
			var a = rl, o = n.contextType;
			typeof o == "object" && o && (a = wu(o)), a = new n(r, a), t.memoizedState = a.state !== null && a.state !== void 0 ? a.state : null, a.updater = dg, t.stateNode = a, a._reactInternals = t, a = t.stateNode, a.props = r, a.state = t.memoizedState, a.refs = {}, df(t), o = n.contextType, a.context = typeof o == "object" && o ? wu(o) : rl, a.state = t.memoizedState, typeof (o = n.getDerivedStateFromProps) == "function" && (ug(t, n, o, r), a.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof a.getSnapshotBeforeUpdate == "function" || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (o = a.state, typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount(), o !== a.state && dg.enqueueReplaceState(a, a.state, null), yf(t, r, a, i), vf(), a.state = t.memoizedState), typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !0;
		} else if (e === null) {
			a = t.stateNode;
			var s = t.memoizedProps, c = mg(n, s);
			a.props = c;
			var l = a.context, u = n.contextType;
			o = rl, typeof u == "object" && u && (o = wu(u));
			var d = n.getDerivedStateFromProps;
			u = typeof d == "function" || typeof a.getSnapshotBeforeUpdate == "function", s = t.pendingProps !== s, u || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (s || l !== o) && pg(t, a, r, o), uf = !1;
			var f = t.memoizedState;
			a.state = f, yf(t, r, a, i), vf(), l = t.memoizedState, s || f !== l || uf ? (typeof d == "function" && (ug(t, n, d, r), l = t.memoizedState), (c = uf || fg(t, n, c, r, f, l, o)) ? (u || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount()), typeof a.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = l), a.props = r, a.state = l, a.context = o, r = c) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
		} else {
			a = t.stateNode, ff(e, t), o = t.memoizedProps, u = mg(n, o), a.props = u, d = t.pendingProps, f = a.context, l = n.contextType, c = rl, typeof l == "object" && l && (c = wu(l)), s = n.getDerivedStateFromProps, (l = typeof s == "function" || typeof a.getSnapshotBeforeUpdate == "function") || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (o !== d || f !== c) && pg(t, a, r, c), uf = !1, f = t.memoizedState, a.state = f, yf(t, r, a, i), vf();
			var p = t.memoizedState;
			o !== d || f !== p || uf || e !== null && e.dependencies !== null && Su(e.dependencies) ? (typeof s == "function" && (ug(t, n, s, r), p = t.memoizedState), (u = uf || fg(t, n, u, r, f, p, c) || e !== null && e.dependencies !== null && Su(e.dependencies)) ? (l || typeof a.UNSAFE_componentWillUpdate != "function" && typeof a.componentWillUpdate != "function" || (typeof a.componentWillUpdate == "function" && a.componentWillUpdate(r, p, c), typeof a.UNSAFE_componentWillUpdate == "function" && a.UNSAFE_componentWillUpdate(r, p, c)), typeof a.componentDidUpdate == "function" && (t.flags |= 4), typeof a.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = p), a.props = r, a.state = p, a.context = c, r = u) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), r = !1);
		}
		return a = r, l_(e, t), r = !!(t.flags & 128), a || r ? (a = t.stateNode, n = r && typeof n.getDerivedStateFromError != "function" ? null : a.render(), t.flags |= 1, e !== null && r ? (t.child = cf(t, e.child, null, i), t.child = cf(t, null, n, i)) : Eg(e, t, n, i), t.memoizedState = a.state, e = t.child) : e = e1(e, t, i), e;
	}
	function p_(e, t, n, r) {
		return du(), t.flags |= 256, Eg(e, t, n, r), t.child;
	}
	var m_ = {
		dehydrated: null,
		treeContext: null,
		retryLane: 0,
		hydrationErrors: null
	};
	function h_(e) {
		return {
			baseLanes: e,
			cachePool: _d()
		};
	}
	function g_(e, t, n) {
		return e = e === null ? 0 : e.childLanes & ~n, t && (e |= wy), e;
	}
	function __(e, t, n) {
		var r = t.pendingProps, a = !1, o = !!(t.flags & 128), s;
		if ((s = o) || (s = e !== null && e.memoizedState === null ? !1 : !!(sp.current & 2)), s && (a = !0, t.flags &= -129), s = !!(t.flags & 32), t.flags &= -33, e === null) {
			if (P) {
				if (a ? np(t) : ap(), (e = N) ? (e = c8(e, au), (e = e !== null && e.data !== "&" ? e : null) !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: Sl === null ? null : {
						id: Cl,
						overflow: wl
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = fl(e), n.return = t, t.child = n, ru = t, N = null)) : e = null, e === null) throw su(t);
				return t.lanes = u8(e) ? 32 : 536870912, null;
			}
			return o = r.children, r = r.fallback, a ? (ap(), a = t.mode, o = y_({
				mode: "hidden",
				children: o
			}, a), r = ul(r, a, n, null), o.return = t, r.return = t, o.sibling = r, t.child = o, r = t.child, r.memoizedState = h_(n), r.childLanes = g_(e, s, n), t.memoizedState = m_, i_(null, r)) : (np(t), v_(t, o));
		}
		var c = e.memoizedState;
		if (c !== null) {
			var l = c.dehydrated;
			if (l !== null) return function(e, t, n, r, a, o, s, c) {
				if (n) return t.flags & 256 ? (np(t), t.flags &= -257, b_(e, t, c)) : t.memoizedState === null ? (ap(), o = a.fallback, s = t.mode, a = y_({
					mode: "visible",
					children: a.children
				}, s), o = ul(o, s, c, null), o.flags |= 2, a.return = t, o.return = t, a.sibling = o, t.child = a, cf(t, e.child, null, c), a = t.child, a.memoizedState = h_(c), a.childLanes = g_(e, r, c), t.memoizedState = m_, i_(null, a)) : (ap(), t.child = e.child, t.flags |= 128, null);
				if (np(t), u8(o)) {
					if (r = o.nextSibling && o.nextSibling.dataset) var l = r.dgst;
					return (r = l) !== "" && (a = Error(i(419)), a.stack = "", a.digest = r, pu({
						value: a,
						source: null,
						stack: null
					})), b_(e, t, c);
				}
				if (Tg || xu(e, t, c, !1), r = (c & e.childLanes) !== 0, Tg || r) {
					if (Sf.current !== null) return b_(e, t, c);
					if ((r = K) !== null && (a = Cn(r, c)) !== 0 && a !== s.retryLane) throw s.retryLane = a, el(e, a), x2(r, e, a), wg;
					return l8(o) || o4(), b_(e, t, c);
				}
				return l8(o) ? (t.flags |= 192, t.child = e.child, null) : (e = s.treeContext, N = f8(o.nextSibling), ru = t, P = !0, iu = null, au = !1, e !== null && nu(t, e), t = v_(t, a.children), t.flags |= 0x8001000, t);
			}(e, t, o, s, r, l, c, n);
		}
		return a ? (ap(), a = r.fallback, o = t.mode, c = e.child, l = c.sibling, r = sl(c, {
			mode: "hidden",
			children: r.children
		}), r.subtreeFlags = c.subtreeFlags & 0x47f00000, l === null ? (a = ul(a, o, n, null), a.flags |= 2) : a = sl(l, a), a.return = t, r.return = t, r.sibling = a, t.child = r, i_(null, r), r = t.child, (a = e.child.memoizedState) === null ? a = h_(n) : ((o = a.cachePool) === null ? o = _d() : (c = F._currentValue, o = o.parent === c ? o : {
			parent: c,
			pool: c
		}), a = {
			baseLanes: a.baseLanes | n,
			cachePool: o
		}), r.memoizedState = a, r.childLanes = g_(e, s, n), t.memoizedState = m_, i_(e.child, r)) : (np(t), n = e.child, e = n.sibling, n = sl(n, {
			mode: "visible",
			children: r.children
		}), n.return = t, n.sibling = null, e !== null && ((s = t.deletions) === null ? (t.deletions = [e], t.flags |= 16) : s.push(e)), t.child = n, t.memoizedState = null, n);
	}
	function v_(e, t) {
		return t = y_({
			mode: "visible",
			children: t
		}, e.mode), t.return = e, e.child = t;
	}
	function y_(e, t) {
		return e = al(22, e, null, t), e.lanes = 0, e;
	}
	function b_(e, t, n) {
		return cf(t, e.child, null, n), e = v_(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
	}
	function x_(e, t, n) {
		e.lanes |= t;
		var r = e.alternate;
		r !== null && (r.lanes |= t), yu(e.return, t, n);
	}
	function S_(e) {
		for (var t = null; e !== null;) {
			var n = e.alternate;
			n !== null && up(n) === null && (t = e), e = e.sibling;
		}
		return t;
	}
	function C_(e, t, n, r, i, a) {
		var o = e.memoizedState;
		o === null ? e.memoizedState = {
			isBackwards: t,
			rendering: null,
			renderingStartTime: 0,
			last: r,
			tail: n,
			tailMode: i,
			treeForkCount: a
		} : (o.isBackwards = t, o.rendering = null, o.renderingStartTime = 0, o.last = r, o.tail = n, o.tailMode = i, o.treeForkCount = a);
	}
	function w_(e) {
		var t = e.child;
		for (e.child = null; t !== null;) {
			var n = t.sibling;
			t.sibling = e.child, e.child = t, t = n;
		}
	}
	function T_(e, t, n) {
		var r = t.pendingProps, i = r.revealOrder, a = r.tail;
		r = r.children;
		var o = sp.current;
		if (t.flags & 128) return cp(t, o), null;
		var s = !!(o & 2);
		if (s ? (o = o & 1 | 2, t.flags |= 128) : o &= 1, cp(t, o), i === "backwards" && e !== null ? (w_(e), Eg(e, t, r, n), w_(e)) : Eg(e, t, r, n), r = P ? yl : 0, !s && e !== null && e.flags & 128) e: for (e = t.child; e !== null;) {
			if (e.tag === 13) e.memoizedState !== null && x_(e, n, t);
			else if (e.tag === 19) x_(e, n, t);
			else if (e.child !== null) {
				e.child.return = e, e = e.child;
				continue;
			}
			if (e === t) break;
			for (; e.sibling === null;) {
				if (e.return === null || e.return === t) break e;
				e = e.return;
			}
			e.sibling.return = e.return, e = e.sibling;
		}
		switch (i) {
			case "backwards":
				(n = S_(t.child)) === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null, w_(t)), C_(t, !0, i, null, a, r);
				break;
			case "unstable_legacy-backwards":
				for (n = null, i = t.child, t.child = null; i !== null;) {
					if ((e = i.alternate) !== null && up(e) === null) {
						t.child = i;
						break;
					}
					e = i.sibling, i.sibling = n, n = i, i = e;
				}
				C_(t, !0, n, null, a, r);
				break;
			case "together":
				C_(t, !1, null, null, void 0, r);
				break;
			case "independent":
				t.memoizedState = null;
				break;
			default: (n = S_(t.child)) === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null), C_(t, !1, i, n, a, r);
		}
		return t.child;
	}
	function E_(e, t, n) {
		var r = t.pendingProps;
		return _u(t, t.type, r.value), Eg(e, t, r.children, n), t.child;
	}
	function e1(e, t, n) {
		if (e !== null && (t.dependencies = e.dependencies), xy |= t.lanes, (n & t.childLanes) === 0) {
			if (e !== null) {
				if (xu(e, t, n, !1), (n & t.childLanes) === 0) return null;
			} else return null;
		}
		if (e !== null && t.child !== e.child) throw Error(i(153));
		if (t.child !== null) {
			for (e = t.child, n = sl(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null;) e = e.sibling, n = n.sibling = sl(e, e.pendingProps), n.return = t;
			n.sibling = null;
		}
		return t.child;
	}
	function t1(e, t) {
		return (e.lanes & t) !== 0 || !!((e = e.dependencies) !== null && Su(e));
	}
	function n1(e, t, n) {
		if (e !== null) {
			if (e.memoizedProps !== t.pendingProps) Tg = !0;
			else {
				if (!t1(e, n) && !(t.flags & 128)) return Tg = !1, function(e, t, n) {
					switch (t.tag) {
						case 3:
							ot(t, t.stateNode.containerInfo), _u(t, F, e.memoizedState.cache), du();
							break;
						case 27:
						case 5:
							ct(t);
							break;
						case 4:
							ot(t, t.stateNode.containerInfo);
							break;
						case 10:
							_u(t, t.type, t.memoizedProps.value);
							break;
						case 31:
							if (t.memoizedState !== null) return t.flags |= 128, rp(t), null;
							break;
						case 13:
							var r = t.memoizedState;
							if (r !== null) {
								if (r.dehydrated !== null) return np(t), t.flags |= 128, null;
								r = xu(e, t, n, !1);
								var i = t.child.childLanes;
								return r || (n & i) !== 0 ? __(e, t, n) : (np(t), (e = e1(e, t, n)) === null ? null : e.sibling);
							}
							np(t);
							break;
						case 19:
							if (t.flags & 128) return T_(e, t, n);
							if (i = !!(e.flags & 128), r = (n & t.childLanes) !== 0, r ||= (xu(e, t, n, !1), (n & t.childLanes) !== 0), i) {
								if (r) return T_(e, t, n);
								t.flags |= 128;
							}
							if ((i = t.memoizedState) !== null && (i.rendering = null, i.tail = null, i.lastEffect = null), cp(t, sp.current), r) break;
							return null;
						case 22: return t.lanes = 0, r_(e, t, n, t.pendingProps);
						case 24: _u(t, F, e.memoizedState.cache);
					}
					return e1(e, t, n);
				}(e, t, n);
				Tg = !!(e.flags & 131072);
			}
		} else Tg = !1, P && t.flags & 1048576 && El(t, yl, t.index);
		switch (t.lanes = 0, t.tag) {
			case 16:
				e: {
					var r = t.pendingProps;
					if (e = wd(t.elementType), t.type = e, typeof e == "function") ol(e) ? (r = mg(e, r), t.tag = 1, t = f_(null, t, e, r, n)) : (t.tag = 0, t = u_(null, t, e, r, n));
					else {
						if (e != null) {
							var a = e.$$typeof;
							if (a === le) {
								t.tag = 11, t = e_(null, t, e, r, n);
								break e;
							}
							if (a === fe) {
								t.tag = 14, t = t_(null, t, e, r, n);
								break e;
							}
							if (a === ce) {
								t.tag = 10, t.type = e, t = E_(null, t, n);
								break e;
							}
						}
						throw t = Se(e) || e, Error(i(306, t, ""));
					}
				}
				return t;
			case 0: return u_(e, t, t.type, t.pendingProps, n);
			case 1: return r = t.type, a = mg(r, t.pendingProps), f_(e, t, r, a, n);
			case 3:
				e: {
					if (ot(t, t.stateNode.containerInfo), e === null) throw Error(i(387));
					r = t.pendingProps;
					var o = t.memoizedState;
					a = o.element, ff(e, t), yf(t, r, null, n);
					var s = t.memoizedState;
					if (r = s.cache, _u(t, F, r), r !== o.cache && bu(t, [F], n, !0), vf(), r = s.element, o.isDehydrated) {
						if (o = {
							element: r,
							isDehydrated: !1,
							cache: s.cache
						}, t.updateQueue.baseState = o, t.memoizedState = o, t.flags & 256) {
							t = p_(e, t, r, n);
							break e;
						}
						if (r !== a) {
							a = hl(Error(i(424)), t), pu(a), t = p_(e, t, r, n);
							break e;
						}
						for (e = (e = t.stateNode.containerInfo).nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, N = f8(e.firstChild), ru = t, P = !0, iu = null, au = !0, n = lf(t, null, r, n), t.child = n; n;) n.flags = n.flags & -3 | 0x8001000, n = n.sibling;
					} else {
						if (du(), r === a) {
							t = e1(e, t, n);
							break e;
						}
						Eg(e, t, r, n);
					}
					t = t.child;
				}
				return t;
			case 26: return l_(e, t), e === null ? (n = T8(t.type, null, t.pendingProps, null)) ? t.memoizedState = n : P || (t.stateNode = y6(t.type, t.pendingProps, it.current, t)) : t.memoizedState = T8(t.type, e.memoizedProps, t.pendingProps, e.memoizedState), null;
			case 27: return ct(t), e === null && P && (r = t.stateNode = g8(t.type, t.pendingProps, it.current), ru = t, au = !0, a = N, tb(t.type) ? (p8 = a, N = f8(r.firstChild)) : N = a), Eg(e, t, t.pendingProps.children, n), l_(e, t), e === null && (t.flags |= 4194304), t.child;
			case 5: return e === null && P && ((a = r = N) && ((r = o8(r, t.type, t.pendingProps, au)) === null ? a = !1 : (t.stateNode = r, ru = t, N = f8(r.firstChild), au = !1, a = !0)), a || su(t)), ct(t), a = t.type, o = t.pendingProps, s = e === null ? null : e.memoizedProps, r = o.children, b6(a, o) ? r = null : s !== null && b6(a, s) && (t.flags |= 32), t.memoizedState !== null && (a = bp(e, t, Cp, null, null, n), wx._currentValue = a), l_(e, t), Eg(e, t, r, n), t.child;
			case 6: return e === null && P && ((e = n = N) && ((n = s8(n, t.pendingProps, au)) === null ? e = !1 : (t.stateNode = n, ru = t, N = null, e = !0)), e || su(t)), null;
			case 13: return __(e, t, n);
			case 4: return ot(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = cf(t, null, r, n) : Eg(e, t, r, n), t.child;
			case 11: return e_(e, t, t.type, t.pendingProps, n);
			case 7: return r = t.pendingProps, l_(e, t), Eg(e, t, r, n), t.child;
			case 8:
			case 12: return Eg(e, t, t.pendingProps.children, n), t.child;
			case 10: return E_(e, t, n);
			case 9: return a = t.type._context, r = t.pendingProps.children, Cu(t), a = wu(a), r = r(a), t.flags |= 1, Eg(e, t, r, n), t.child;
			case 14: return t_(e, t, t.type, t.pendingProps, n);
			case 15: return n_(e, t, t.type, t.pendingProps, n);
			case 19: return T_(e, t, n);
			case 31: return c_(e, t, n);
			case 22: return r_(e, t, n, t.pendingProps);
			case 24: return Cu(t), r = wu(F), e === null ? ((a = hd()) === null && (a = K, o = rd(), a.pooledCache = o, o.refCount++, o !== null && (a.pooledCacheLanes |= n), a = o), t.memoizedState = {
				parent: r,
				cache: a
			}, df(t), _u(t, F, a)) : ((e.lanes & n) !== 0 && (ff(e, t), yf(t, null, null, n), vf()), a = e.memoizedState, o = t.memoizedState, a.parent === r ? (r = o.cache, _u(t, F, r), r !== a.cache && bu(t, [F], n, !0)) : (a = {
				parent: r,
				cache: r
			}, t.memoizedState = a, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = a), _u(t, F, r))), Eg(e, t, t.pendingProps.children, n), t.child;
			case 30: return t.stateNode === null && (t.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}), (r = t.pendingProps).name != null && r.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : P && eu(t), e !== null && e.memoizedProps.name !== r.name ? t.flags |= 4194816 : l_(e, t), Eg(e, t, r.children, n), t.child;
			case 29: throw t.pendingProps;
		}
		throw Error(i(156, t.tag));
	}
	function r1(e) {
		e.flags |= 4;
	}
	function i1(e, t, n, r, i) {
		var a;
		if ((a = !!(e.mode & 32)) && (a = n === null ? fx(t, r) : fx(t, r) && (r.src !== n.src || r.srcSet !== n.srcSet)), a) {
			if (e.flags |= 16777216, (i & 335544128) === i) {
				if (e.stateNode.complete) e.flags |= 8192;
				else if (r4()) e.flags |= 8192;
				else throw Td = xd, yd;
			}
		} else e.flags &= -16777217;
	}
	function a1(e, t) {
		if (t.type !== "stylesheet" || t.state.loading & 4) e.flags &= -16777217;
		else if (e.flags |= 16777216, !px(t)) {
			if (r4()) e.flags |= 8192;
			else throw Td = xd, yd;
		}
	}
	function o1(e, t) {
		t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag === 22 ? 536870912 : vn(), e.lanes |= t, Ty |= t);
	}
	function s1(e, t) {
		if (!P) switch (e.tailMode) {
			case "visible": break;
			case "collapsed":
				for (var n = e.tail, r = null; n !== null;) n.alternate !== null && (r = n), n = n.sibling;
				r === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : r.sibling = null;
				break;
			default:
				for (t = e.tail, n = null; t !== null;) t.alternate !== null && (n = t), t = t.sibling;
				n === null ? e.tail = null : n.sibling = null;
		}
	}
	function H(e) {
		var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
		if (t) for (var i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags & 0x47f00000, r |= i.flags & 0x47f00000, i.return = e, i = i.sibling;
		else for (i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags, r |= i.flags, i.return = e, i = i.sibling;
		return e.subtreeFlags |= r, e.childLanes = n, t;
	}
	function c1(e, t, n) {
		var r = t.pendingProps;
		switch (tu(t), t.tag) {
			case 16:
			case 15:
			case 0:
			case 11:
			case 7:
			case 8:
			case 12:
			case 9:
			case 14:
			case 1: return H(t), null;
			case 3: return n = t.stateNode, r = null, e !== null && (r = e.memoizedState.cache), t.memoizedState.cache !== r && (t.flags |= 2048), vu(F), st(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (uu(t) ? r1(t) : e === null || e.memoizedState.isDehydrated && !(t.flags & 256) || (t.flags |= 1024, fu())), H(t), null;
			case 26:
				var a = t.type, o = t.memoizedState;
				return e === null ? (r1(t), o === null ? (H(t), i1(t, a, null, r, n)) : (H(t), a1(t, o))) : o ? o === e.memoizedState ? (H(t), t.flags &= -16777217) : (r1(t), H(t), a1(t, o)) : ((e = e.memoizedProps) !== r && r1(t), H(t), i1(t, a, e, r, n)), null;
			case 27:
				if (lt(t), n = it.current, a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && r1(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return H(t), t.subtreeFlags &= -33554433, null;
					}
					e = nt.current, uu(t) ? cu(t, e) : (e = g8(a, r, n), t.stateNode = e, r1(t));
				}
				return H(t), t.subtreeFlags &= -33554433, null;
			case 5:
				if (lt(t), a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && r1(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return H(t), t.subtreeFlags &= -33554433, null;
					}
					if (o = nt.current, uu(t)) cu(t, o);
					else {
						var s = g6(it.current);
						switch (o) {
							case 1:
								o = s.createElementNS("http://www.w3.org/2000/svg", a);
								break;
							case 2:
								o = s.createElementNS("http://www.w3.org/1998/Math/MathML", a);
								break;
							default: switch (a) {
								case "svg":
									o = s.createElementNS("http://www.w3.org/2000/svg", a);
									break;
								case "math":
									o = s.createElementNS("http://www.w3.org/1998/Math/MathML", a);
									break;
								case "script":
									o = s.createElement("div"), o.innerHTML = "<script><\/script>", o = o.removeChild(o.firstChild);
									break;
								case "select":
									o = typeof r.is == "string" ? s.createElement("select", { is: r.is }) : s.createElement("select"), r.multiple ? o.multiple = !0 : r.size && (o.size = r.size);
									break;
								default: o = typeof r.is == "string" ? s.createElement(a, { is: r.is }) : s.createElement(a);
							}
						}
						o[nr] = t, o[rr] = r;
						e: for (s = t.child; s !== null;) {
							if (s.tag === 5 || s.tag === 6) o.appendChild(s.stateNode);
							else if (s.tag !== 4 && s.tag !== 27 && s.child !== null) {
								s.child.return = s, s = s.child;
								continue;
							}
							if (s === t) break;
							for (; s.sibling === null;) {
								if (s.return === null || s.return === t) break e;
								s = s.return;
							}
							s.sibling.return = s.return, s = s.sibling;
						}
						switch (t.stateNode = o, u6(o, a, r), a) {
							case "button":
							case "input":
							case "select":
							case "textarea":
								r = !!r.autoFocus;
								break;
							case "img":
								r = !0;
								break;
							default: r = !1;
						}
						r && r1(t);
					}
				}
				return H(t), t.subtreeFlags &= -33554433, i1(t, t.type, e === null ? null : e.memoizedProps, t.pendingProps, n), null;
			case 6:
				if (e && t.stateNode != null) e.memoizedProps !== r && r1(t);
				else {
					if (typeof r != "string" && t.stateNode === null) throw Error(i(166));
					if (e = it.current, uu(t)) {
						if (e = t.stateNode, n = t.memoizedProps, r = null, (a = ru) !== null) switch (a.tag) {
							case 27:
							case 5: r = a.memoizedProps;
						}
						e[nr] = t, (e = !!(e.nodeValue === n || r !== null && !0 === r.suppressHydrationWarning || c6(e.nodeValue, n))) || su(t, !0);
					} else e = g6(e).createTextNode(r), e[nr] = t, t.stateNode = e;
				}
				return H(t), null;
			case 31:
				if (n = t.memoizedState, e === null || e.memoizedState !== null) {
					if (r = uu(t), n !== null) {
						if (e === null) {
							if (!r) throw Error(i(318));
							if (e = t.memoizedState, !(e = e === null ? null : e.dehydrated)) throw Error(i(557));
							e[nr] = t;
						} else du(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						H(t), e = !1;
					} else n = fu(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
					if (!e) return t.flags & 256 ? (op(t), t) : (op(t), null);
					if (t.flags & 128) throw Error(i(558));
				}
				return H(t), null;
			case 13:
				if (r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
					if (a = uu(t), r !== null && r.dehydrated !== null) {
						if (e === null) {
							if (!a) throw Error(i(318));
							if (a = t.memoizedState, !(a = a === null ? null : a.dehydrated)) throw Error(i(317));
							a[nr] = t;
						} else du(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						H(t), a = !1;
					} else a = fu(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = a), a = !0;
					if (!a) return t.flags & 256 ? (op(t), t) : (op(t), null);
				}
				return op(t), t.flags & 128 ? (t.lanes = n, t) : (n = r !== null, e = e !== null && e.memoizedState !== null, n && (r = t.child, a = null, r.alternate !== null && r.alternate.memoizedState !== null && r.alternate.memoizedState.cachePool !== null && (a = r.alternate.memoizedState.cachePool.pool), o = null, r.memoizedState !== null && r.memoizedState.cachePool !== null && (o = r.memoizedState.cachePool.pool), o !== a && (r.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), o1(t, t.updateQueue), H(t), null);
			case 4: return st(), e === null && T3(t.stateNode.containerInfo), t.flags |= 67108864, H(t), null;
			case 10: return vu(t.type), H(t), null;
			case 19:
				if (lp(t), (r = t.memoizedState) === null) return H(t), null;
				if (a = !!(t.flags & 128), (o = r.rendering) === null) {
					if (a) s1(r, !1);
					else {
						if (by !== 0 || e !== null && e.flags & 128) for (e = t.child; e !== null;) {
							if ((o = up(e)) !== null) {
								for (t.flags |= 128, s1(r, !1), e = o.updateQueue, t.updateQueue = e, o1(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null;) cl(n, e), n = n.sibling;
								return cp(t, sp.current & 1 | 2), P && Tl(t, r.treeForkCount), t.child;
							}
							e = e.sibling;
						}
						r.tail !== null && St() > i2 && (t.flags |= 128, a = !0, s1(r, !1), t.lanes = 4194304);
					}
				} else {
					if (!a) {
						if ((e = up(o)) !== null) {
							if (t.flags |= 128, a = !0, e = e.updateQueue, t.updateQueue = e, o1(t, e), s1(r, !0), r.tail === null && r.tailMode !== "collapsed" && r.tailMode !== "visible" && !o.alternate && !P) return H(t), null;
						} else 2 * St() - r.renderingStartTime > i2 && n !== 536870912 && (t.flags |= 128, a = !0, s1(r, !1), t.lanes = 4194304);
					}
					r.isBackwards ? (o.sibling = t.child, t.child = o) : ((e = r.last) === null ? t.child = o : e.sibling = o, r.last = o);
				}
				if (r.tail !== null) {
					e = r.tail;
					e: {
						for (n = e; n !== null;) {
							if (n.alternate !== null) {
								n = !1;
								break e;
							}
							n = n.sibling;
						}
						n = !0;
					}
					return r.rendering = e, r.tail = e.sibling, r.renderingStartTime = St(), e.sibling = null, o = sp.current, o = a ? o & 1 | 2 : o & 1, r.tailMode === "visible" || r.tailMode === "collapsed" || !n || P ? cp(t, o) : (n = o, O(ep, t), O(sp, n), tp === null && (tp = t)), P && Tl(t, r.treeForkCount), e;
				}
				return H(t), null;
			case 22:
			case 23: return op(t), Ef(), r = t.memoizedState !== null, e === null ? r && (t.flags |= 8192) : e.memoizedState !== null !== r && (t.flags |= 8192), r ? n & 536870912 && !(t.flags & 128) && (H(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : H(t), (n = t.updateQueue) !== null && o1(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), r = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (r = t.memoizedState.cachePool.pool), r !== n && (t.flags |= 2048), e !== null && tt(md), null;
			case 24: return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), vu(F), H(t), null;
			case 25: return null;
			case 30: return t.flags |= 33554432, H(t), null;
		}
		throw Error(i(156, t.tag));
	}
	function l1(e, t) {
		switch (tu(t), t.tag) {
			case 1: return (e = t.flags) & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 3: return vu(F), st(), (e = t.flags) & 65536 && !(e & 128) ? (t.flags = e & -65537 | 128, t) : null;
			case 26:
			case 27:
			case 5: return lt(t), null;
			case 31:
				if (t.memoizedState !== null) {
					if (op(t), t.alternate === null) throw Error(i(340));
					du();
				}
				return (e = t.flags) & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 13:
				if (op(t), (e = t.memoizedState) !== null && e.dehydrated !== null) {
					if (t.alternate === null) throw Error(i(340));
					du();
				}
				return (e = t.flags) & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 19: return lp(t), (e = t.flags) & 65536 ? (t.flags = e & -65537 | 128, (e = t.memoizedState) !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
			case 4: return st(), null;
			case 10: return vu(t.type), null;
			case 22:
			case 23: return op(t), Ef(), e !== null && tt(md), (e = t.flags) & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 24: return vu(F), null;
			default: return null;
		}
	}
	function u1(e, t) {
		switch (tu(t), t.tag) {
			case 3:
				vu(F), st();
				break;
			case 26:
			case 27:
			case 5:
				lt(t);
				break;
			case 4:
				st();
				break;
			case 31:
				t.memoizedState !== null && op(t);
				break;
			case 13:
				op(t);
				break;
			case 19:
				lp(t);
				break;
			case 10:
				vu(t.type);
				break;
			case 22:
			case 23:
				op(t), Ef(), e !== null && tt(md);
				break;
			case 24: vu(F);
		}
	}
	function d1(e, t) {
		try {
			var n = t.updateQueue, r = n === null ? null : n.lastEffect;
			if (r !== null) {
				var i = r.next;
				n = i;
				do {
					if ((n.tag & e) === e) {
						r = void 0;
						var a = n.create, o = n.inst;
						r = a(), o.destroy = r;
					}
					n = n.next;
				} while (n !== i);
			}
		} catch (e) {
			Z(t, t.return, e);
		}
	}
	function f1(e, t, n) {
		try {
			var r = t.updateQueue, i = r === null ? null : r.lastEffect;
			if (i !== null) {
				var a = i.next;
				r = a;
				do {
					if ((r.tag & e) === e) {
						var o = r.inst, s = o.destroy;
						if (s !== void 0) {
							o.destroy = void 0, i = t;
							var c = n, l = s;
							try {
								l();
							} catch (e) {
								Z(i, c, e);
							}
						}
					}
					r = r.next;
				} while (r !== a);
			}
		} catch (e) {
			Z(t, t.return, e);
		}
	}
	function p1(e) {
		var t = e.updateQueue;
		if (t !== null) {
			var n = e.stateNode;
			try {
				xf(t, n);
			} catch (t) {
				Z(e, e.return, t);
			}
		}
	}
	function m1(e, t, n) {
		n.props = mg(e.type, e.memoizedProps), n.state = e.memoizedState;
		try {
			n.componentWillUnmount();
		} catch (n) {
			Z(e, t, n);
		}
	}
	function h1(e, t) {
		try {
			var n = e.ref;
			if (n !== null) {
				switch (e.tag) {
					case 26:
					case 27:
					case 5:
						var r = e.stateNode;
						break;
					case 30:
						var i = e.stateNode, a = _c(e.memoizedProps, i);
						(i.ref === null || i.ref.name !== a) && (i.ref = fb(a)), r = i.ref;
						break;
					case 7:
						if (e.stateNode === null) {
							var o = new pb(e);
							p(e.child, !1, t8, o, void 0, void 0), e.stateNode = o;
						}
						r = e.stateNode;
						break;
					default: r = e.stateNode;
				}
				typeof n == "function" ? e.refCleanup = n(r) : n.current = r;
			}
		} catch (n) {
			Z(e, t, n);
		}
	}
	function g1(e, t) {
		var n = e.ref, r = e.refCleanup;
		if (n !== null) {
			if (typeof r == "function") try {
				r();
			} catch (n) {
				Z(e, t, n);
			} finally {
				e.refCleanup = null, (e = e.alternate) != null && (e.refCleanup = null);
			}
			else if (typeof n == "function") try {
				n(null);
			} catch (n) {
				Z(e, t, n);
			}
			else n.current = null;
		}
	}
	function _1(e, t) {
		if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null) for (var n = 0; n < t.length; n++) r8(e.stateNode, t[n]);
	}
	function v1(e) {
		for (var t = e.return; t !== null && (x1(t) && r8(e.stateNode, t.stateNode), !b1(t));) t = t.return;
	}
	function y1(e) {
		for (var t = e.return; t !== null && (x1(t) && i8(e.stateNode, t.stateNode), !b1(t));) t = t.return;
	}
	function b1(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 27;
	}
	function x1(e) {
		return e && e.tag === 7 && e.stateNode !== null;
	}
	function S1(e) {
		var t = e.type, n = e.memoizedProps, r = e.stateNode;
		try {
			switch (t) {
				case "button":
				case "input":
				case "select":
				case "textarea":
					n.autoFocus && r.focus();
					break;
				case "img": n.src ? r.src = n.src : n.srcSet && (r.srcset = n.srcSet);
			}
		} catch (t) {
			Z(e, e.return, t);
		}
	}
	function C1(e, t, n) {
		try {
			var r = e.stateNode;
			f6(r, e.type, n, t), r[rr] = t;
		} catch (t) {
			Z(e, e.return, t);
		}
	}
	function w1(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && tb(e.type) || e.tag === 4;
	}
	function T1(e) {
		e: for (;;) {
			for (; e.sibling === null;) {
				if (e.return === null || w1(e.return)) return null;
				e = e.return;
			}
			for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18;) {
				if (e.tag === 27 && tb(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
				e.child.return = e, e = e.child;
			}
			if (!(e.flags & 2)) return e.stateNode;
		}
	}
	function E1(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(i, t) : ((t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).appendChild(i), (n = n._reactRootContainer) != null || t.onclick !== null || (t.onclick = xi)), _1(e, r), j = !0;
		else if (i !== 4 && (i === 27 && (_1(e, r), r = null, tb(e.type) && (n = e.stateNode, t = null)), (e = e.child) !== null)) for (E1(e, t, n, r), e = e.sibling; e !== null;) E1(e, t, n, r), e = e.sibling;
	}
	function e0(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? n.insertBefore(i, t) : n.appendChild(i), _1(e, r), j = !0;
		else if (i !== 4 && (i === 27 && (_1(e, r), r = null, tb(e.type) && (n = e.stateNode)), (e = e.child) !== null)) for (e0(e, t, n, r), e = e.sibling; e !== null;) e0(e, t, n, r), e = e.sibling;
	}
	function t0(e) {
		var t = e.stateNode, n = e.memoizedProps;
		try {
			for (var r = e.type, i = t.attributes; i.length;) t.removeAttributeNode(i[0]);
			u6(t, r, n), t[nr] = e, t[rr] = n;
		} catch (t) {
			Z(e, e.return, t);
		}
	}
	var n0 = !1, r0 = null;
	function i0(e) {
		(e.tag === 30 || e.subtreeFlags & 33554432) && (n0 = !0);
	}
	var a0 = null;
	function o0() {
		var e = a0;
		return a0 = null, e;
	}
	var s0 = 0;
	function c0(e, t, n, r, i) {
		return s0 = 0, l0(e.child, t, n, r, i);
	}
	function l0(e, t, n, r, i) {
		for (var a = !1; e !== null;) {
			if (e.tag === 5) {
				var o = e.stateNode;
				if (r !== null) {
					var s = sb(o);
					r.push(s), s.view && (a = !0);
				} else a || sb(o).view && (a = !0);
				n0 = !0, ib(o, s0 === 0 ? t : t + "_" + s0, n), s0++;
			} else e.tag === 22 && e.memoizedState !== null || e.tag === 30 && i || l0(e.child, t, n, r, i) && (a = !0);
			e = e.sibling;
		}
		return a;
	}
	function u0(e, t) {
		for (; e !== null;) e.tag === 5 ? ab(e.stateNode, e.memoizedProps) : e.tag === 22 && e.memoizedState !== null || e.tag === 30 && t || u0(e.child, t), e = e.sibling;
	}
	function d0(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if ((e.tag !== 22 || e.memoizedState === null) && (d0(e), e.tag === 30 && e.flags & 18874368 && e.stateNode.paired)) {
				var t = e.memoizedProps;
				if (t.name == null || t.name === "auto") throw Error(i(544));
				var n = t.name;
				(t = yc(t.default, t.share)) !== "none" && (c0(e, n, t, null, !1) || u0(e.child, !1));
			}
			e = e.sibling;
		}
	}
	function f0(e, t) {
		if (e.tag === 30) {
			var n = e.stateNode, r = e.memoizedProps, i = _c(r, n), a = yc(r.default, n.paired ? r.share : r.enter);
			a === "none" ? d0(e) : c0(e, i, a, null, !1) ? (d0(e), n.paired || t || b2(e, r.onEnter)) : u0(e.child, !1);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) f0(e, t), e = e.sibling;
		else d0(e);
	}
	function p0(e) {
		if (r0 !== null && r0.size !== 0) {
			var t = r0;
			if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
				if (e.tag !== 22 || e.memoizedState === null) {
					if (e.tag === 30 && e.flags & 18874368) {
						var n = e.memoizedProps, r = n.name;
						if (r != null && r !== "auto") {
							var i = t.get(r);
							if (i !== void 0) {
								var a = yc(n.default, n.share);
								if (a !== "none" && (c0(e, r, a, null, !1) ? (a = e.stateNode, i.paired = a, a.paired = i, b2(e, n.onShare)) : u0(e.child, !1)), t.delete(r), t.size === 0) break;
							}
						}
					}
					p0(e);
				}
				e = e.sibling;
			}
		}
	}
	function m0(e) {
		if (e.tag === 30) {
			var t = e.memoizedProps, n = _c(t, e.stateNode), r = r0 === null ? void 0 : r0.get(n), i = yc(t.default, r === void 0 ? t.exit : t.share);
			i !== "none" && (c0(e, n, i, null, !1) ? r === void 0 ? b2(e, t.onExit) : (i = e.stateNode, r.paired = i, i.paired = r, r0.delete(n), b2(e, t.onShare)) : u0(e.child, !1)), r0 !== null && p0(e);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) m0(e), e = e.sibling;
		else r0 !== null && p0(e);
	}
	function h0(e) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var t = e.memoizedProps, n = _c(t, e.stateNode);
				t = yc(t.default, t.update), e.flags &= -5, t !== "none" && c0(e, n, t, e.memoizedState = [], !1);
			} else e.subtreeFlags & 33554432 && h0(e);
			e = e.sibling;
		}
	}
	function g0(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if (e.tag !== 22 || e.memoizedState === null) {
				if (e.tag === 30 && e.flags & 18874368) {
					var t = e.stateNode;
					t.paired !== null && (t.paired = null, u0(e.child, !1));
				}
				g0(e);
			}
			e = e.sibling;
		}
	}
	function _0(e) {
		if (e.tag === 30) e.stateNode.paired = null, u0(e.child, !1), g0(e);
		else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) _0(e), e = e.sibling;
		else g0(e);
	}
	function v0(e) {
		for (e = e.child; e !== null;) e.tag === 30 ? u0(e.child, !1) : e.subtreeFlags & 33554432 && v0(e), e = e.sibling;
	}
	function y0(e, t, n, r, i, a, o) {
		for (var s = !1; t !== null;) {
			if (t.tag === 5) {
				var c = t.stateNode;
				if (a !== null && s0 < a.length) {
					var l = a[s0], u = sb(c);
					(l.view || u.view) && (s = !0);
					var d;
					if (d = !(e.flags & 4)) {
						if (u.clip) d = !0;
						else {
							d = l.rect;
							var f = u.rect;
							d = d.y !== f.y || d.x !== f.x || d.height !== f.height || d.width !== f.width;
						}
					}
					d && (e.flags |= 4), u.abs ? u = !l.abs : (l = l.rect, u = u.rect, u = l.height !== u.height || l.width !== u.width), u && (e.flags |= 32);
				} else e.flags |= 32;
				e.flags & 4 && ib(c, s0 === 0 ? n : n + "_" + s0, i), s && e.flags & 4 || (a0 === null && (a0 = []), a0.push(c, s0 === 0 ? r : r + "_" + s0, t.memoizedProps)), s0++;
			} else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && o ? e.flags |= t.flags & 32 : y0(e, t.child, n, r, i, a, o) && (s = !0));
			t = t.sibling;
		}
		return s;
	}
	function b0(e, t) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var n = e.memoizedProps, r = e.stateNode, i = _c(n, r), a = yc(n.default, n.update);
				if (t) {
					r = r.clones;
					var o = r === null ? null : r.map(cb);
				} else o = e.memoizedState, e.memoizedState = null;
				r = e;
				var s = e.child;
				s0 = 0, i = y0(r, s, i, i, a, o, !1), e.flags & 4 && i && (t || b2(e, n.onUpdate));
			} else e.subtreeFlags & 33554432 && b0(e, t);
			e = e.sibling;
		}
	}
	var x0 = !1, U = !1, S0 = !1, C0 = !1, w0 = typeof WeakSet == "function" ? WeakSet : Set, T0 = null, E0 = !1, ev = !1, tv = !1, nv = !1;
	function rv(e, t, n) {
		if (e = e.containerInfo, m6 = o5, e = bs(e), xs(e)) {
			if ("selectionStart" in e) var r = {
				start: e.selectionStart,
				end: e.selectionEnd
			};
			else e: {
				r = (r = e.ownerDocument) && r.defaultView || window;
				var i = r.getSelection && r.getSelection();
				if (i && i.rangeCount !== 0) {
					r = i.anchorNode;
					var a = i.anchorOffset, o = i.focusNode;
					i = i.focusOffset;
					try {
						r.nodeType, o.nodeType;
					} catch {
						r = null;
						break e;
					}
					var s = 0, c = -1, l = -1, u = 0, d = 0, f = e, p = null;
					t: for (;;) {
						for (var m; f !== r || a !== 0 && f.nodeType !== 3 || (c = s + a), f !== o || i !== 0 && f.nodeType !== 3 || (l = s + i), f.nodeType === 3 && (s += f.nodeValue.length), (m = f.firstChild) !== null;) p = f, f = m;
						for (;;) {
							if (f === e) break t;
							if (p === r && ++u === a && (c = s), p === o && ++d === i && (l = s), (m = f.nextSibling) !== null) break;
							f = p, p = f.parentNode;
						}
						f = m;
					}
					r = c === -1 || l === -1 ? null : {
						start: c,
						end: l
					};
				} else r = null;
			}
			r ||= {
				start: 0,
				end: 0
			};
		} else r = null;
		for (h6 = {
			focusedElem: e,
			selectionRange: r
		}, o5 = !1, n = (n & 335544064) === n, T0 = t, t = n ? 9270 : 1024; T0 !== null;) {
			if (e = T0, n && (r = e.deletions) !== null) for (a = 0; a < r.length; a++) n && m0(r[a]);
			if (e.alternate === null && e.flags & 2) n && i0(e), iv(n);
			else {
				if (e.tag === 22) {
					if (r = e.alternate, e.memoizedState !== null) {
						r !== null && r.memoizedState === null && n && m0(r), iv(n);
						continue;
					}
					if (r !== null && r.memoizedState !== null) {
						n && i0(e), iv(n);
						continue;
					}
				}
				r = e.child, (e.subtreeFlags & t) !== 0 && r !== null ? (r.return = e, T0 = r) : (n && h0(e), iv(n));
			}
		}
		r0 = null;
	}
	function iv(e) {
		for (; T0 !== null;) {
			var t = T0, n = e, r = t.alternate, a = t.flags;
			switch (t.tag) {
				case 0:
				case 11:
				case 15: break;
				case 1:
					if (a & 1024 && r !== null) {
						n = void 0, a = r.memoizedProps, r = r.memoizedState;
						var o = t.stateNode;
						try {
							var s = mg(t.type, a);
							n = o.getSnapshotBeforeUpdate(s, r), o.__reactInternalSnapshotBeforeUpdate = n;
						} catch (e) {
							Z(t, t.return, e);
						}
					}
					break;
				case 3:
					if (a & 1024) {
						if (r = t.stateNode.containerInfo, (n = r.nodeType) === 9) a8(r);
						else if (n === 1) switch (r.nodeName) {
							case "HEAD":
							case "HTML":
							case "BODY":
								a8(r);
								break;
							default: r.textContent = "";
						}
					}
					break;
				case 5:
				case 26:
				case 27:
				case 6:
				case 4:
				case 17: break;
				case 30:
					n && r !== null && (n = _c(r.memoizedProps, r.stateNode), a = t.memoizedProps, (a = yc(a.default, a.update)) !== "none" && c0(r, n, a, r.memoizedState = [], !0));
					break;
				default: if (a & 1024) throw Error(i(163));
			}
			if ((r = t.sibling) !== null) {
				r.return = t.return, T0 = r;
				break;
			}
			T0 = t.return;
		}
	}
	function av(e, t, n) {
		var r = n.flags;
		switch (n.tag) {
			case 0:
			case 11:
			case 15:
				Cv(e, n), r & 4 && d1(5, n);
				break;
			case 1:
				if (Cv(e, n), r & 4) {
					if (e = n.stateNode, t === null) try {
						e.componentDidMount();
					} catch (e) {
						Z(n, n.return, e);
					}
					else {
						var i = mg(n.type, t.memoizedProps);
						t = t.memoizedState;
						try {
							e.componentDidUpdate(i, t, e.__reactInternalSnapshotBeforeUpdate);
						} catch (e) {
							Z(n, n.return, e);
						}
					}
				}
				r & 64 && p1(n), r & 512 && h1(n, n.return);
				break;
			case 3:
				if (Cv(e, n), r & 64 && (e = n.updateQueue) !== null) {
					if (t = null, n.child !== null) switch (n.child.tag) {
						case 27:
						case 5:
						case 1: t = n.child.stateNode;
					}
					try {
						xf(e, t);
					} catch (e) {
						Z(n, n.return, e);
					}
				}
				break;
			case 27: t === null && r & 4 && t0(n);
			case 26:
			case 5:
				Cv(e, n), t === null && r & 4 && S1(n), r & 512 && h1(n, n.return);
				break;
			case 12:
				Cv(e, n);
				break;
			case 31:
				Cv(e, n), r & 4 && pv(e, n);
				break;
			case 13:
				Cv(e, n), r & 4 && mv(e, n), r & 64 && (e = n.memoizedState) !== null && (e = e.dehydrated) !== null && (n = t3.bind(null, n), d8(e, n));
				break;
			case 22:
				if (!(r = n.memoizedState !== null || x0)) {
					var a = t !== null && t.memoizedState !== null || U;
					t = x0, i = U, x0 = r, (U = a) && !i ? (r = 2, n.subtreeFlags & 8772 && (r |= 1), Tv(e, n, r)) : Cv(e, n), x0 = t, U = i;
				}
				break;
			case 30:
				Cv(e, n), r & 512 && h1(n, n.return);
				break;
			case 7: r & 512 && h1(n, n.return);
			default: Cv(e, n);
		}
	}
	function ov(e, t) {
		for (e = e.child; e !== null;) sv(e, t), e = e.sibling;
	}
	function sv(e, t) {
		switch (e.tag) {
			case 5:
			case 26:
				try {
					var n = e.stateNode;
					if (t) {
						var r = n.style;
						typeof r.setProperty == "function" ? r.setProperty("display", "none", "important") : r.display = "none";
					} else {
						var i = e.stateNode, a = e.memoizedProps.style, o = a != null && a.hasOwnProperty("display") ? a.display : null;
						i.style.display = o == null || typeof o == "boolean" ? "" : ("" + o).trim();
					}
				} catch (t) {
					Z(e, e.return, t);
				}
				cv(e, t);
				break;
			case 6:
				try {
					e.stateNode.nodeValue = t ? "" : e.memoizedProps, j = !0;
				} catch (t) {
					Z(e, e.return, t);
				}
				break;
			case 18:
				try {
					var s = e.stateNode;
					t ? rb(s, !0) : rb(e.stateNode, !1);
				} catch (t) {
					Z(e, e.return, t);
				}
				break;
			case 22:
			case 23:
				e.memoizedState === null && ov(e, t);
				break;
			default: ov(e, t);
		}
	}
	function cv(e, t) {
		if (e.subtreeFlags & 67108864) for (e = e.child; e !== null;) {
			e: {
				var n = e, r = t;
				switch (n.tag) {
					case 4:
						sv(n, r);
						break e;
					case 22:
						n.memoizedState === null && cv(n, r);
						break e;
					default: cv(n, r);
				}
			}
			e = e.sibling;
		}
	}
	function lv(e) {
		var t = e.alternate;
		t !== null && (e.alternate = null, lv(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode) !== null && dr(t), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
	}
	var W = null, uv = !1;
	function dv(e, t, n) {
		for (n = n.child; n !== null;) fv(e, t, n), n = n.sibling;
	}
	function fv(e, t, n) {
		if (on && typeof on.onCommitFiberUnmount == "function") try {
			on.onCommitFiberUnmount(an, n);
		} catch {}
		switch (n.tag) {
			case 26:
				U || g1(n, t), dv(e, t, n), n.memoizedState ? n.memoizedState.count-- : n.stateNode && !U && (n = n.stateNode).parentNode.removeChild(n);
				break;
			case 27:
				U || g1(n, t), y1(n);
				var r = W, i = uv;
				tb(n.type) && (W = n.stateNode, uv = !1), dv(e, t, n), _8(n.stateNode, n.type, n.memoizedProps), W = r, uv = i;
				break;
			case 5: U || g1(n, t), y1(n);
			case 6:
				if (n.tag === 6 && y1(n), r = W, i = uv, W = null, dv(e, t, n), W = r, uv = i, W !== null) {
					if (uv) try {
						(W.nodeType === 9 ? W.body : W.nodeName === "HTML" ? W.ownerDocument.body : W).removeChild(n.stateNode), j = !0;
					} catch (e) {
						Z(n, t, e);
					}
					else try {
						W.removeChild(n.stateNode), j = !0;
					} catch (e) {
						Z(n, t, e);
					}
				}
				break;
			case 18:
				W !== null && (uv ? (e = W, nb(e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, n.stateNode), i7(e)) : nb(W, n.stateNode));
				break;
			case 4:
				r = W, i = uv, W = n.stateNode.containerInfo, uv = !0, dv(e, t, n), W = r, uv = i;
				break;
			case 0:
			case 11:
			case 14:
			case 15:
				f1(2, n, t), U || f1(4, n, t), dv(e, t, n);
				break;
			case 1:
				U || (g1(n, t), typeof (r = n.stateNode).componentWillUnmount == "function" && m1(n, t, r)), dv(e, t, n);
				break;
			case 21:
				dv(e, t, n);
				break;
			case 22:
				U = (r = U) || n.memoizedState !== null, dv(e, t, n), U = r;
				break;
			case 30:
				g1(n, t), dv(e, t, n);
				break;
			case 7:
				U || g1(n, t), dv(e, t, n);
				break;
			default: dv(e, t, n);
		}
	}
	function pv(e, t) {
		if (t.memoizedState === null && (e = t.alternate) !== null && (e = e.memoizedState) !== null) {
			e = e.dehydrated;
			try {
				i7(e);
			} catch (e) {
				Z(t, t.return, e);
			}
		}
	}
	function mv(e, t) {
		if (t.memoizedState === null && (e = t.alternate) !== null && (e = e.memoizedState) !== null && (e = e.dehydrated) !== null) try {
			i7(e);
		} catch (e) {
			Z(t, t.return, e);
		}
	}
	function hv(e, t) {
		var n = function(e) {
			switch (e.tag) {
				case 31:
				case 13:
				case 19:
					var t = e.stateNode;
					return t === null && (t = e.stateNode = new w0()), t;
				case 22: return e = e.stateNode, (t = e._retryCache) === null && (t = e._retryCache = new w0()), t;
				default: throw Error(i(435, e.tag));
			}
		}(e);
		t.forEach(function(t) {
			if (!n.has(t)) {
				n.add(t);
				var r = n3.bind(null, e, t);
				t.then(r, r);
			}
		});
	}
	function gv(e, t, n) {
		var r = t.deletions;
		if (r !== null) for (var a = 0; a < r.length; a++) {
			var o = r[a], s = e, c = t, l = c;
			e: for (; l !== null;) {
				switch (l.tag) {
					case 27:
						if (tb(l.type)) {
							W = l.stateNode, uv = !1;
							break e;
						}
						break;
					case 5:
						W = l.stateNode, uv = !1;
						break e;
					case 3:
					case 4:
						W = l.stateNode.containerInfo, uv = !0;
						break e;
				}
				l = l.return;
			}
			if (W === null) throw Error(i(160));
			fv(s, c, o), W = null, uv = !1, (s = o.alternate) !== null && (s.return = null), o.return = null;
		}
		if (t.subtreeFlags & 13886) for (t = t.child; t !== null;) vv(t, e, n), t = t.sibling;
	}
	var _v = null;
	function vv(e, t, n) {
		var r = e.alternate, a = e.flags;
		switch (e.tag) {
			case 0:
			case 11:
			case 14:
			case 15:
				if (a & 4 && (r = e.updateQueue, (r = r === null ? null : r.events) !== null)) for (var o = 0; o < r.length; o++) {
					var s = r[o];
					s.ref.impl = s.nextImpl;
				}
				gv(t, e, n), yv(e), a & 4 && (f1(3, e, e.return), d1(3, e), f1(5, e, e.return));
				break;
			case 1:
				gv(t, e, n), yv(e), a & 512 && (U || r === null || g1(r, r.return)), a & 64 && x0 && (e = e.updateQueue) !== null && (t = e.callbacks) !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? t : n.concat(t));
				break;
			case 26:
				if (o = _v, gv(t, e, n), yv(e), a & 512 && (U || r === null || g1(r, r.return)), a & 4) {
					if (a = r === null ? null : r.memoizedState, n = e.memoizedState, r === null) {
						if (n === null) {
							if (e.stateNode === null) {
								if (x0) e.stateNode = y6(e.type, e.memoizedProps, t.containerInfo, e);
								else {
									e: {
										t = e.type, n = e.memoizedProps, a = o.ownerDocument || o;
										t: switch (t) {
											case "title":
												(!(r = a.getElementsByTagName("title")[0]) || r[lr] || r[nr] || r.namespaceURI === "http://www.w3.org/2000/svg" || r.hasAttribute("itemprop")) && (r = a.createElement(t), a.head.insertBefore(r, a.querySelector("head > title"))), u6(r, t, n), r[nr] = e, A(r), t = r;
												break e;
											case "link":
												if (o = ux("link", "href", a).get(t + (n.href || ""))) {
													for (s = 0; s < o.length; s++) if ((r = o[s]).getAttribute("href") === (n.href == null || n.href === "" ? null : n.href) && r.getAttribute("rel") === (n.rel == null ? null : n.rel) && r.getAttribute("title") === (n.title == null ? null : n.title) && r.getAttribute("crossorigin") === (n.crossOrigin == null ? null : n.crossOrigin)) {
														o.splice(s, 1);
														break t;
													}
												}
												r = a.createElement(t), u6(r, t, n), a.head.appendChild(r);
												break;
											case "meta":
												if (o = ux("meta", "content", a).get(t + (n.content || ""))) {
													for (s = 0; s < o.length; s++) if ((r = o[s]).getAttribute("content") === (n.content == null ? null : "" + n.content) && r.getAttribute("name") === (n.name == null ? null : n.name) && r.getAttribute("property") === (n.property == null ? null : n.property) && r.getAttribute("http-equiv") === (n.httpEquiv == null ? null : n.httpEquiv) && r.getAttribute("charset") === (n.charSet == null ? null : n.charSet)) {
														o.splice(s, 1);
														break t;
													}
												}
												r = a.createElement(t), u6(r, t, n), a.head.appendChild(r);
												break;
											default: throw Error(i(468, t));
										}
										r[nr] = e, A(r), t = r;
									}
									e.stateNode = t;
								}
							} else x0 || dx(o, e.type, e.stateNode);
						} else e.stateNode = ax(o, n, e.memoizedProps);
					} else a === n ? n === null && e.stateNode !== null && C1(e, e.memoizedProps, r.memoizedProps) : (a === null ? (t = r.stateNode) === null || U || t.parentNode.removeChild(t) : a.count--, n === null ? x0 || dx(o, e.type, e.stateNode) : ax(o, n, e.memoizedProps));
				}
				break;
			case 27:
				gv(t, e, n), yv(e), a & 512 && (U || r === null || g1(r, r.return)), r !== null && a & 4 && C1(e, e.memoizedProps, r.memoizedProps);
				break;
			case 5:
				if (o = S0, S0 = !1, gv(t, e, n), S0 = o, yv(e), a & 512 && (U || r === null || g1(r, r.return)), e.flags & 32) {
					t = e.stateNode;
					try {
						pi(t, ""), j = !0;
					} catch (t) {
						Z(e, e.return, t);
					}
				}
				a & 4 && e.stateNode != null && (t = e.memoizedProps, C1(e, t, r === null ? t : r.memoizedProps)), a & 1024 && (C0 = !0);
				break;
			case 6:
				if (gv(t, e, n), yv(e), a & 4) {
					if (e.stateNode === null) throw Error(i(162));
					t = e.memoizedProps, n = e.stateNode;
					try {
						n.nodeValue = t, j = !0;
					} catch (t) {
						Z(e, e.return, t);
					}
				}
				break;
			case 3:
				if (j = !1, lx = null, o = _v, _v = x8(t.containerInfo), gv(t, e, n), _v = o, yv(e), a & 4 && r !== null && r.memoizedState.isDehydrated) try {
					i7(t.containerInfo);
				} catch (t) {
					Z(e, e.return, t);
				}
				C0 && (C0 = !1, bv(e)), j = !1;
				break;
			case 4:
				a = S0, S0 = x0, r = wr(), o = _v, _v = x8(e.stateNode.containerInfo), gv(t, e, n), yv(e), _v = o, j && ev && (tv = !0), j = r, S0 = a;
				break;
			case 12:
				gv(t, e, n), yv(e);
				break;
			case 31:
				gv(t, e, n), yv(e), a & 4 && (t = e.updateQueue) !== null && (e.updateQueue = null, hv(e, t));
				break;
			case 13:
				gv(t, e, n), yv(e), e.child.flags & 8192 && e.memoizedState !== null != (r !== null && r.memoizedState !== null) && (n2 = St()), a & 4 && (t = e.updateQueue) !== null && (e.updateQueue = null, hv(e, t));
				break;
			case 22:
				o = e.memoizedState !== null, s = r !== null && r.memoizedState !== null;
				var c = x0, l = U, u = S0;
				x0 = c || o, S0 = u || o, U = l || s, gv(t, e, n), U = l, S0 = u, x0 = c, yv(e), a & 8192 && (t = e.stateNode, t._visibility = o ? t._visibility & -2 : t._visibility | 1, !o || r === null || s || x0 || U || (t = s || U, n = x0, r = U, x0 = o || x0, U = t, wv(e, 2), x0 = n, U = r), !o && S0 || ov(e, o)), a & 4 && (t = e.updateQueue) !== null && (n = t.retryQueue) !== null && (t.retryQueue = null, hv(e, n));
				break;
			case 19:
				gv(t, e, n), yv(e), a & 4 && (t = e.updateQueue) !== null && (e.updateQueue = null, hv(e, t));
				break;
			case 30:
				a & 512 && (U || r === null || g1(r, r.return)), a = wr(), o = ev, s = (n & 335544064) === n, c = e.memoizedProps, ev = s && yc(c.default, c.update) !== "none", gv(t, e, n), yv(e), s && r !== null && j && (e.flags |= 4), ev = o, j = a;
				break;
			case 21: break;
			case 7: a & 512 && (U || r === null || g1(r, r.return)), r && r.stateNode !== null && (r.stateNode._fragmentFiber = e);
			default: gv(t, e, n), yv(e);
		}
	}
	function yv(e) {
		var t = e.flags;
		if (t & 2) {
			try {
				for (var n, r = e.return; r !== null;) {
					if (w1(r)) {
						n = r;
						break;
					}
					r = r.return;
				}
				r = null;
				for (var a = e.return; a !== null;) {
					if (x1(a)) {
						var o = a.stateNode;
						r === null ? r = [o] : r.push(o);
					}
					if (b1(a)) break;
					a = a.return;
				}
				var s = r;
				if (n == null) throw Error(i(160));
				switch (n.tag) {
					case 27:
						var c = n.stateNode;
						e0(e, T1(e), c, s);
						break;
					case 5:
						var l = n.stateNode;
						n.flags & 32 && (pi(l, ""), n.flags &= -33), e0(e, T1(e), l, s);
						break;
					case 3:
					case 4:
						var u = n.stateNode.containerInfo;
						E1(e, T1(e), u, s);
						break;
					default: throw Error(i(161));
				}
			} catch (t) {
				Z(e, e.return, t);
			}
			e.flags &= -3;
		}
		t & 4096 && (e.flags &= -4097);
	}
	function bv(e) {
		if (e.subtreeFlags & 1024) for (e = e.child; e !== null;) {
			var t = e;
			bv(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, o5 = !0, t.reset(), o5 = !1), e = e.sibling;
		}
	}
	function xv(e, t) {
		if (t.subtreeFlags & 9270) for (t = t.child; t !== null;) Sv(t, e), t = t.sibling;
		else b0(t, !1);
	}
	function Sv(e, t) {
		var n = e.alternate;
		if (n === null) f0(e, !1);
		else switch (e.tag) {
			case 3:
				if (nv = E0 = !1, o0(), xv(t, e), !E0 && !tv) {
					if ((e = a0) !== null) for (var r = 0; r < e.length; r += 3) {
						n = e[r];
						var i = e[r + 1];
						ab(n, e[r + 2]), (n = n.ownerDocument.documentElement) !== null && n.animate({
							opacity: [0, 0],
							pointerEvents: ["none", "none"]
						}, {
							duration: 0,
							fill: "forwards",
							pseudoElement: "::view-transition-group(" + i + ")"
						});
					}
					e = t.containerInfo, (e = e.nodeType === 9 ? e.documentElement : e.ownerDocument.documentElement) !== null && e.style.viewTransitionName === "" && (e.style.viewTransitionName = "none", e.animate({
						opacity: [0, 0],
						pointerEvents: ["none", "none"]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition-group(root)"
					}), e.animate({
						width: [0, 0],
						height: [0, 0]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition"
					})), nv = !0;
				}
				a0 = null;
				break;
			case 5:
				xv(t, e);
				break;
			case 4:
				r = E0, E0 = !1, xv(t, e), E0 && (tv = !0), E0 = r;
				break;
			case 22:
				e.memoizedState === null && (n.memoizedState === null ? xv(t, e) : f0(e, !1));
				break;
			case 30:
				r = E0, i = o0(), E0 = !1, xv(t, e), E0 && (e.flags |= 4);
				var a = e.memoizedProps, o = e.stateNode;
				t = _c(a, o), o = _c(n.memoizedProps, o);
				var s = yc(a.default, a.update);
				s === "none" ? t = !1 : (a = n.memoizedState, n.memoizedState = null, n = e.child, s0 = 0, t = y0(e, n, t, o, s, a, !0), s0 !== (a === null ? 0 : a.length) && (e.flags |= 32)), e.flags & 4 && t ? (b2(e, e.memoizedProps.onUpdate), a0 = i) : i !== null && (i.push.apply(i, a0), a0 = i), E0 = e.flags & 32 ? !0 : r;
				break;
			default: xv(t, e);
		}
	}
	function Cv(e, t) {
		if (t.subtreeFlags & 8772) for (t = t.child; t !== null;) av(e, t.alternate, t), t = t.sibling;
	}
	function wv(e, t) {
		for (e = e.child; e !== null;) {
			var n = e, r = t;
			switch (n.tag) {
				case 0:
				case 11:
				case 14:
				case 15:
					f1(4, n, n.return), wv(n, r);
					break;
				case 1:
					g1(n, n.return);
					var i = n.stateNode;
					typeof i.componentWillUnmount == "function" && m1(n, n.return, i), wv(n, r);
					break;
				case 27: r & 2 && _8(n.stateNode, n.type, n.memoizedProps);
				case 5:
					g1(n, n.return), n.tag !== 5 && n.tag !== 27 || y1(n), wv(n, r);
					break;
				case 6:
					y1(n);
					break;
				case 26:
					g1(n, n.return), i = n.stateNode, n.memoizedState !== null || i === null || U || i.parentNode.removeChild(i), wv(n, r);
					break;
				case 22:
					n.memoizedState === null && wv(n, r);
					break;
				case 30:
					g1(n, n.return), wv(n, r);
					break;
				case 7: g1(n, n.return);
				default: wv(n, r);
			}
			e = e.sibling;
		}
	}
	function Tv(e, t, n) {
		for (n = t.subtreeFlags & 8772 ? n : n & -2, t = t.child; t !== null;) {
			var r = t.alternate, i = e, a = t, o = a.flags, s = !!(n & 1);
			switch (a.tag) {
				case 0:
				case 11:
				case 15:
					Tv(i, a, n), d1(4, a);
					break;
				case 1:
					if (Tv(i, a, n), r = a, typeof (i = r.stateNode).componentDidMount == "function") try {
						i.componentDidMount();
					} catch (e) {
						Z(r, r.return, e);
					}
					if (r = a, (i = r.updateQueue) !== null) {
						var c = r.stateNode;
						try {
							var l = i.shared.hiddenCallbacks;
							if (l !== null) for (i.shared.hiddenCallbacks = null, i = 0; i < l.length; i++) bf(l[i], c);
						} catch (e) {
							Z(r, r.return, e);
						}
					}
					s && o & 64 && p1(a), h1(a, a.return);
					break;
				case 27: n & 2 && t0(a);
				case 5:
					a.tag !== 5 && a.tag !== 27 || v1(a), Tv(i, a, n), s && r === null && o & 4 && S1(a), h1(a, a.return);
					break;
				case 6:
					v1(a);
					break;
				case 26:
					c = a.stateNode, a.memoizedState !== null || c === null || x0 || dx(x8(c.ownerDocument), a.type, c), Tv(i, a, n), s && r === null && o & 4 && S1(a), h1(a, a.return);
					break;
				case 12:
					Tv(i, a, n);
					break;
				case 31:
					Tv(i, a, n), s && o & 4 && pv(i, a);
					break;
				case 13:
					Tv(i, a, n), s && o & 4 && mv(i, a);
					break;
				case 22:
					a.memoizedState === null && Tv(i, a, n), h1(a, a.return);
					break;
				case 30:
					Tv(i, a, n), h1(a, a.return);
					break;
				case 7: h1(a, a.return);
				default: Tv(i, a, n);
			}
			t = t.sibling;
		}
	}
	function Ev(e, t) {
		var n = null;
		e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && id(n));
	}
	function ey(e, t) {
		e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), (t = t.memoizedState.cache) !== e && (t.refCount++, e != null && id(e));
	}
	function ty(e, t, n, r) {
		var i = (n & 335544064) === n;
		if (t.subtreeFlags & (i ? 10262 : 10256)) for (t = t.child; t !== null;) ny(e, t, n, r), t = t.sibling;
		else i && v0(t);
	}
	function ny(e, t, n, r) {
		var i = (n & 335544064) === n;
		i && t.alternate === null && t.return !== null && t.return.alternate !== null && _0(t);
		var a = t.flags;
		switch (t.tag) {
			case 0:
			case 11:
			case 15:
				ty(e, t, n, r), a & 2048 && d1(9, t);
				break;
			case 1:
				ty(e, t, n, r);
				break;
			case 3:
				ty(e, t, n, r), i && nv && (e = e.containerInfo, (e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e).style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), (e = e.ownerDocument.documentElement) !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), a & 2048 && (a = null, t.alternate !== null && (a = t.alternate.memoizedState.cache), (t = t.memoizedState.cache) !== a && (t.refCount++, a != null && id(a)));
				break;
			case 12:
				if (a & 2048) {
					ty(e, t, n, r), a = t.stateNode;
					try {
						var o = t.memoizedProps, s = o.id, c = o.onPostCommit;
						typeof c == "function" && c(s, t.alternate === null ? "mount" : "update", a.passiveEffectDuration, -0);
					} catch (e) {
						Z(t, t.return, e);
					}
				} else ty(e, t, n, r);
				break;
			case 31:
			case 13:
				ty(e, t, n, r);
				break;
			case 23: break;
			case 22:
				o = t.stateNode, s = t.alternate, t.memoizedState === null ? (i && s !== null && s.memoizedState !== null && _0(t), o._visibility & 2 ? ty(e, t, n, r) : (o._visibility |= 2, ry(e, t, n, r, !!(t.subtreeFlags & 10256)))) : (i && s !== null && s.memoizedState === null && _0(s), o._visibility & 2 ? ty(e, t, n, r) : iy(e, t)), a & 2048 && Ev(s, t);
				break;
			case 24:
				ty(e, t, n, r), a & 2048 && ey(t.alternate, t);
				break;
			case 30:
				i && (a = t.alternate) !== null && (u0(a.child, !0), u0(t.child, !0)), ty(e, t, n, r);
				break;
			default: ty(e, t, n, r);
		}
	}
	function ry(e, t, n, r, i) {
		for (i &&= !!(t.subtreeFlags & 10256), t = t.child; t !== null;) {
			var a = e, o = t, s = n, c = r, l = o.flags;
			switch (o.tag) {
				case 0:
				case 11:
				case 15:
					ry(a, o, s, c, i), d1(8, o);
					break;
				case 23: break;
				case 22:
					var u = o.stateNode;
					o.memoizedState === null ? (u._visibility |= 2, ry(a, o, s, c, i)) : u._visibility & 2 ? ry(a, o, s, c, i) : iy(a, o), i && l & 2048 && Ev(o.alternate, o);
					break;
				case 24:
					ry(a, o, s, c, i), i && l & 2048 && ey(o.alternate, o);
					break;
				default: ry(a, o, s, c, i);
			}
			t = t.sibling;
		}
	}
	function iy(e, t) {
		if (t.subtreeFlags & 10256) for (t = t.child; t !== null;) {
			var n = e, r = t, i = r.flags;
			switch (r.tag) {
				case 22:
					iy(n, r), i & 2048 && Ev(r.alternate, r);
					break;
				case 24:
					iy(n, r), i & 2048 && ey(r.alternate, r);
					break;
				default: iy(n, r);
			}
			t = t.sibling;
		}
	}
	var ay = 8192;
	function oy(e, t, n) {
		if (e.subtreeFlags & ay) for (e = e.child; e !== null;) sy(e, t, n), e = e.sibling;
	}
	function sy(e, t, n) {
		switch (e.tag) {
			case 26:
				oy(e, t, n), e.flags & ay && (e.memoizedState === null ? (e = e.stateNode, (t & 335544128) === t && hx(n, e)) : gx(n, _v, e.memoizedState, e.memoizedProps));
				break;
			case 5:
				oy(e, t, n), e.flags & ay && (e = e.stateNode, (t & 335544128) === t && hx(n, e));
				break;
			case 3:
			case 4:
				var r = _v;
				_v = x8(e.stateNode.containerInfo), oy(e, t, n), _v = r;
				break;
			case 22:
				e.memoizedState === null && ((r = e.alternate) !== null && r.memoizedState !== null ? (r = ay, ay = 16777216, oy(e, t, n), ay = r) : oy(e, t, n));
				break;
			case 30:
				if ((e.flags & ay) !== 0 && (r = e.memoizedProps.name) != null && r !== "auto") {
					var i = e.stateNode;
					i.paired = null, r0 === null && (r0 = /* @__PURE__ */ new Map()), r0.set(r, i);
				}
				oy(e, t, n);
				break;
			default: oy(e, t, n);
		}
	}
	function cy(e) {
		var t = e.alternate;
		if (t !== null && (e = t.child) !== null) {
			t.child = null;
			do
				t = e.sibling, e.sibling = null, e = t;
			while (e !== null);
		}
	}
	function ly(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				T0 = r, fy(r, e);
			}
			cy(e);
		}
		if (e.subtreeFlags & 10256) for (e = e.child; e !== null;) uy(e), e = e.sibling;
	}
	function uy(e) {
		switch (e.tag) {
			case 0:
			case 11:
			case 15:
				ly(e), e.flags & 2048 && f1(9, e, e.return);
				break;
			case 3:
			case 12:
				ly(e);
				break;
			case 22:
				var t = e.stateNode;
				e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, dy(e)) : ly(e);
				break;
			default: ly(e);
		}
	}
	function dy(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				T0 = r, fy(r, e);
			}
			cy(e);
		}
		for (e = e.child; e !== null;) {
			switch ((t = e).tag) {
				case 0:
				case 11:
				case 15:
					f1(8, t, t.return), dy(t);
					break;
				case 22:
					(n = t.stateNode)._visibility & 2 && (n._visibility &= -3, dy(t));
					break;
				default: dy(t);
			}
			e = e.sibling;
		}
	}
	function fy(e, t) {
		for (; T0 !== null;) {
			var n = T0;
			switch (n.tag) {
				case 0:
				case 11:
				case 15:
					f1(8, n, t);
					break;
				case 23:
				case 22:
					if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
						var r = n.memoizedState.cachePool.pool;
						r != null && r.refCount++;
					}
					break;
				case 24: id(n.memoizedState.cache);
			}
			if ((r = n.child) !== null) r.return = n, T0 = r;
			else for (n = e; T0 !== null;) {
				r = T0;
				var i = r.sibling, a = r.return;
				if (lv(r), r === n) {
					T0 = null;
					break;
				}
				if (i !== null) {
					i.return = a, T0 = i;
					break;
				}
				T0 = a;
			}
		}
	}
	var py = {
		getCacheForType: function(e) {
			var t = wu(F), n = t.data.get(e);
			return n === void 0 && (n = e(), t.data.set(e, n)), n;
		},
		cacheSignal: function() {
			return wu(F).controller.signal;
		}
	}, my = typeof WeakMap == "function" ? WeakMap : Map, G = 0, K = null, q = null, J = 0, Y = 0, hy = null, gy = !1, _y = !1, vy = !1, yy = 0, by = 0, xy = 0, Sy = 0, Cy = 0, wy = 0, Ty = 0, Ey = null, e2 = null, t2 = !1, n2 = 0, r2 = 0, i2 = 1e400, a2 = null, o2 = null, X = 0, s2 = null, c2 = null, l2 = 0, u2 = 0, d2 = null, f2 = null, p2 = null, m2 = null, h2 = null, g2 = 0, _2 = null;
	function v2() {
		return G & 2 && J !== 0 ? J & -J : E.T === null ? En() : g3();
	}
	function y2() {
		if (wy === 0) {
			if (!(J & 536870912) || P) {
				var e = dn;
				!((dn <<= 1) & 3932160) && (dn = 262144), wy = e;
			} else wy = 536870912;
		}
		return (e = ep.current) !== null && (e.flags |= 32), wy;
	}
	function b2(e, t) {
		if (t != null) {
			var n = e.stateNode, r = n.ref;
			r === null && (r = n.ref = fb(_c(e.memoizedProps, n))), m2 === null && (m2 = []), m2.push(t.bind(null, r));
		}
	}
	function x2(e, t, n) {
		(e === K && (Y === 2 || Y === 9) || e.cancelPendingCommit !== null) && (t4(e, 0), T2(e, J, wy, !1)), bn(e, n), G & 2 && e === K || (e === K && (!(G & 2) && (Sy |= n), by === 4 && T2(e, J, wy, !1)), l3(e));
	}
	function S2(e, t, n) {
		if (G & 6) throw Error(i(327));
		var r = !n && !(t & 127) && (t & e.expiredLanes) === 0 || hn(e, t), a = r ? function(e, t) {
			var n = G;
			G |= 2;
			var r = i4(), a = a4();
			K !== e || J !== t ? (a2 = null, i2 = St() + 500, t4(e, t)) : _y = hn(e, t);
			e: do
				try {
					if (Y !== 0 && q !== null) {
						t = q;
						var o = hy;
						t: switch (Y) {
							case 1:
								Y = 0, hy = null, f4(e, t, o, 1);
								break;
							case 2:
							case 9:
								if (Sd(o)) {
									Y = 0, hy = null, d4(t);
									break;
								}
								t = function() {
									Y !== 2 && Y !== 9 || K !== e || (Y = 7), l3(e);
								}, o.then(t, t);
								break e;
							case 3:
								Y = 7;
								break e;
							case 4:
								Y = 5;
								break e;
							case 7:
								Sd(o) ? (Y = 0, hy = null, d4(t)) : (Y = 0, hy = null, f4(e, t, o, 7));
								break;
							case 5:
								var s = null;
								switch (q.tag) {
									case 26: s = q.memoizedState;
									case 5:
									case 27:
										var c = q;
										if (s ? px(s) : c.stateNode.complete) {
											Y = 0, hy = null;
											var l = c.sibling;
											if (l !== null) q = l;
											else {
												var u = c.return;
												u === null ? q = null : (q = u, p4(u));
											}
											break t;
										}
								}
								Y = 0, hy = null, f4(e, t, o, 5);
								break;
							case 6:
								Y = 0, hy = null, f4(e, t, o, 6);
								break;
							case 8:
								e4(), by = 6;
								break e;
							default: throw Error(i(462));
						}
					}
					l4();
					break;
				} catch (t) {
					n4(e, t);
				}
			while (1);
			return gu = hu = null, E.H = r, E.A = a, G = n, q === null ? (K = null, J = 0, wc(), by) : 0;
		}(e, t) : s4(e, t, !0), o = r;
		do {
			if (a === 0) {
				_y && !r && T2(e, t, 0, !1);
				break;
			}
			if (n = e.current.alternate, o && !w2(n)) a = s4(e, t, !1), o = !1;
			else {
				if (a === 2) {
					if (o = t, e.errorRecoveryDisabledLanes & o) var s = 0;
					else s = e.pendingLanes & -536870913, s = s === 0 ? s & 536870912 ? 536870912 : 0 : s;
					if (s !== 0) {
						t = s;
						e: {
							var c = e;
							a = Ey;
							var l = c.current.memoizedState.isDehydrated;
							if (l && (t4(c, s).flags |= 256), (s = s4(c, s, !1)) !== 2 && s !== 6) {
								if (vy && !l) {
									c.errorRecoveryDisabledLanes |= o, Sy |= o, a = 4;
									break e;
								}
								o = e2, e2 = a, o !== null && (e2 === null ? e2 = o : e2.push.apply(e2, o));
							}
							a = s;
						}
						if (o = !1, a !== 2) continue;
					}
				}
				if (a === 1) {
					t4(e, 0), T2(e, t, 0, !0);
					break;
				}
				e: {
					switch (r = e, o = a) {
						case 0:
						case 1: throw Error(i(345));
						case 4: if ((t & 4194048) !== t && (t & 62914560) !== t) break;
						case 6:
							T2(r, t, wy, !gy);
							break e;
						case 2:
							e2 = null;
							break;
						case 3:
						case 5: break;
						default: throw Error(i(329));
					}
					if ((t & 62914560) === t && (a = n2 + 300 - St(), 10 < a)) {
						if (T2(r, t, wy, !gy), mn(r, 0, !0) !== 0) break e;
						l2 = t, r.timeoutHandle = S6(C2.bind(null, r, n, e2, a2, t2, t, wy, Sy, Ty, gy, o, "Throttled", -0, 0), a);
						break e;
					}
					C2(r, n, e2, a2, t2, t, wy, Sy, Ty, gy, o, null, -0, 0);
				}
				break;
			}
		} while (1);
		l3(e);
	}
	function C2(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
		e.timeoutHandle = -1;
		var m = t.subtreeFlags, h = (a & 335544064) === a;
		d = null, (h || m & 8192 || (m & 16785408) == 16785408) && (d = {
			stylesheets: null,
			count: 0,
			imgCount: 0,
			imgBytes: 0,
			suspenseyImages: [],
			waitingForImages: !0,
			waitingForViewTransition: !1,
			unsuspend: xi
		}, r0 = null, sy(t, a, d), h && (m = d, h = e.containerInfo, (h = (h.nodeType === 9 ? h : h.ownerDocument).__reactViewTransition) != null && (m.count++, m.waitingForViewTransition = !0, m = yx.bind(m), h.finished.then(m, m))), m = (a & 62914560) === a ? n2 - St() : (a & 4194048) === a ? r2 - St() : 0, (m = function(e, t) {
			return e.stylesheets && e.count === 0 && Sx(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(n) {
				var r = setTimeout(function() {
					if (e.stylesheets && Sx(e, e.stylesheets), e.unsuspend) {
						var t = e.unsuspend;
						e.unsuspend = null, t();
					}
				}, 6e4 + t);
				0 < e.imgBytes && _x === 0 && (_x = 62500 * function() {
					if (typeof performance.getEntriesByType == "function") {
						for (var e = 0, t = 0, n = performance.getEntriesByType("resource"), r = 0; r < n.length; r++) {
							var i = n[r], a = i.transferSize, o = i.initiatorType, s = i.duration;
							if (a && s && p6(o)) {
								for (o = 0, s = i.responseEnd, r += 1; r < n.length; r++) {
									var c = n[r], l = c.startTime;
									if (l > s) break;
									var u = c.transferSize, d = c.initiatorType;
									u && p6(d) && (c = c.responseEnd, o += u * (c < s ? 1 : (s - l) / (c - l)));
								}
								if (--r, t += 8 * (a + o) / (i.duration / 1e3), e++, 10 < e) break;
							}
						}
						if (0 < e) return t / e / 1e6;
					}
					return navigator.connection && typeof (e = navigator.connection.downlink) == "number" ? e : 5;
				}());
				var i = setTimeout(function() {
					if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && Sx(e, e.stylesheets), e.unsuspend)) {
						var t = e.unsuspend;
						e.unsuspend = null, t();
					}
				}, (e.imgBytes > _x ? 50 : 800) + t);
				return e.unsuspend = n, function() {
					e.unsuspend = null, clearTimeout(r), clearTimeout(i);
				};
			} : null;
		}(d, m)) !== null) ? (l2 = a, e.cancelPendingCommit = m(h4.bind(null, e, t, a, n, r, i, o, s, c, l, u, d, null, f, p)), T2(e, a, o, !l)) : h4(e, t, a, n, r, i, o, s, c, l, u, d);
	}
	function w2(e) {
		for (var t = e;;) {
			var n = t.tag;
			if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue) !== null && (n = n.stores) !== null) for (var r = 0; r < n.length; r++) {
				var i = n[r], a = i.getSnapshot;
				i = i.value;
				try {
					if (!ms(a(), i)) return !1;
				} catch {
					return !1;
				}
			}
			if (n = t.child, t.subtreeFlags & 16384 && n !== null) n.return = t, t = n;
			else {
				if (t === e) break;
				for (; t.sibling === null;) {
					if (t.return === null || t.return === e) return !0;
					t = t.return;
				}
				t.sibling.return = t.return, t = t.sibling;
			}
		}
		return !0;
	}
	function T2(e, t, n, r) {
		t = gn(e, t), t &= ~Cy, t &= ~Sy, e.suspendedLanes |= t, e.pingedLanes &= ~t, r && (e.warmLanes |= t), r = e.expirationTimes;
		for (var i = t; 0 < i;) {
			var a = 31 - cn(i), o = 1 << a;
			r[a] = -1, i &= ~o;
		}
		n !== 0 && xn(e, n, t);
	}
	function E2() {
		return G & 6 ? !0 : (u3(0, !1), !1);
	}
	function e4() {
		if (q !== null) {
			if (Y === 0) var e = q.return;
			else e = q, gu = hu = null, Ep(e), tf = null, nf = 0, e = q;
			for (; e !== null;) u1(e.alternate, e), e = e.return;
			q = null;
		}
	}
	function t4(e, t) {
		var n = e.timeoutHandle;
		return n !== -1 && (e.timeoutHandle = -1, C6(n)), (n = e.cancelPendingCommit) !== null && (e.cancelPendingCommit = null, n()), l2 = 0, e4(), K = e, q = n = sl(e.current, null), J = t, Y = 0, hy = null, gy = !1, _y = hn(e, t), vy = !1, Ty = wy = Cy = Sy = xy = by = 0, e2 = Ey = null, t2 = !1, yy = gn(e, t), wc(), n;
	}
	function n4(e, t) {
		I = null, E.H = og, t === vd || t === bd ? (t = Ed(), Y = 3) : t === yd ? (t = Ed(), Y = 4) : Y = t === wg ? 8 : typeof t == "object" && t && typeof t.then == "function" ? 6 : 1, hy = t, q === null && (by = 1, vg(e, hl(t, e.current)));
	}
	function r4() {
		var e = ep.current;
		return e === null ? !0 : (J & 4194048) === J ? tp === null : (J & 62914560) === J || J & 536870912 ? e === tp : !1;
	}
	function i4() {
		var e = E.H;
		return E.H = og, e === null ? og : e;
	}
	function a4() {
		var e = E.A;
		return E.A = py, e;
	}
	function o4() {
		by = 4, gy || (J & 4194048) !== J && ep.current !== null || (_y = !0), !(xy & 0x7ffffff) && !(Sy & 0x7ffffff) || K === null || T2(K, J, wy, !1);
	}
	function s4(e, t, n) {
		var r = G;
		G |= 2;
		var i = i4(), a = a4();
		(K !== e || J !== t) && (a2 = null, t4(e, t)), t = !1;
		var o = by;
		e: do
			try {
				if (Y !== 0 && q !== null) {
					var s = q, c = hy;
					switch (Y) {
						case 8:
							e4(), o = 6;
							break e;
						case 3:
						case 2:
						case 9:
						case 6:
							ep.current === null && (t = !0);
							var l = Y;
							if (Y = 0, hy = null, f4(e, s, c, l), n && _y) {
								o = 0;
								break e;
							}
							break;
						default: l = Y, Y = 0, hy = null, f4(e, s, c, l);
					}
				}
				c4(), o = by;
				break;
			} catch (t) {
				n4(e, t);
			}
		while (1);
		return t && e.shellSuspendCounter++, gu = hu = null, G = r, E.H = i, E.A = a, q === null && (K = null, J = 0, wc()), o;
	}
	function c4() {
		for (; q !== null;) u4(q);
	}
	function l4() {
		for (; q !== null && !bt();) u4(q);
	}
	function u4(e) {
		var t = n1(e.alternate, e, yy);
		e.memoizedProps = e.pendingProps, t === null ? p4(e) : q = t;
	}
	function d4(e) {
		var t = e, n = t.alternate;
		switch (t.tag) {
			case 15:
			case 0:
				t = d_(n, t, t.pendingProps, t.type, void 0, J);
				break;
			case 11:
				t = d_(n, t, t.pendingProps, t.type.render, t.ref, J);
				break;
			case 5:
				Ep(t);
				var r = t;
				r === ru && (P ? (lu(r), r.tag === 5 && r.stateNode != null && (N = r.stateNode)) : (lu(r), P = !0));
			default: u1(n, t), t = q = cl(t, yy), t = n1(n, t, yy);
		}
		e.memoizedProps = e.pendingProps, t === null ? p4(e) : q = t;
	}
	function f4(e, t, n, r) {
		gu = hu = null, Ep(t), tf = null, nf = 0;
		var i = t.return;
		try {
			if (Cg(e, i, t, n, J)) {
				by = 1, vg(e, hl(n, e.current)), q = null;
				return;
			}
		} catch (t) {
			if (i !== null) throw q = i, t;
			by = 1, vg(e, hl(n, e.current)), q = null;
			return;
		}
		t.flags & 32768 ? (P || r === 1 ? e = !0 : _y || J & 536870912 ? e = !1 : (gy = e = !0, (r === 2 || r === 9 || r === 3 || r === 6) && (r = ep.current) !== null && r.tag === 13 && (r.flags |= 16384)), m4(t, e)) : p4(t);
	}
	function p4(e) {
		var t = e;
		do {
			if (t.flags & 32768) {
				m4(t, gy);
				return;
			}
			e = t.return;
			var n = c1(t.alternate, t, yy);
			if (n !== null) {
				q = n;
				return;
			}
			if ((t = t.sibling) !== null) {
				q = t;
				return;
			}
			q = t = e;
		} while (t !== null);
		by === 0 && (by = 5);
	}
	function m4(e, t) {
		do {
			var n = l1(e.alternate, e);
			if (n !== null) {
				n.flags &= 32767, q = n;
				return;
			}
			if ((n = e.return) !== null && (n.flags |= 32768, n.subtreeFlags = 0, n.deletions = null), !t && (e = e.sibling) !== null) {
				q = e;
				return;
			}
			q = e = n;
		} while (e !== null);
		by = 6, q = null;
	}
	function h4(e, t, n, r, a, o, s, c, l, u, d, f) {
		e.cancelPendingCommit = null;
		do
			S4();
		while (X !== 0);
		if (G & 6) throw Error(i(327));
		if (t !== null) {
			if (t === e.current) throw Error(i(177));
			e === K && (q = K = null, J = 0), c2 = t, s2 = e, l2 = n, d2 = a, f2 = r, function(e, t, n, r, i, a, o) {
				var s = t.lanes | t.childLanes;
				if (u2 = s, s |= Cc, function(e, t, n, r, i, a) {
					var o = e.pendingLanes;
					e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= n, e.entangledLanes &= n, e.errorRecoveryDisabledLanes &= n, e.shellSuspendCounter = 0;
					var s = e.entanglements, c = e.expirationTimes, l = e.hiddenUpdates;
					for (n = o & ~n; 0 < n;) {
						var u = 31 - cn(n), d = 1 << u;
						s[u] = 0, c[u] = -1;
						var f = l[u];
						if (f !== null) for (l[u] = null, u = 0; u < f.length; u++) {
							var p = f[u];
							p !== null && (p.lane &= -536870913);
						}
						n &= ~d;
					}
					r !== 0 && xn(e, r, 0), a !== 0 && i === 0 && e.tag !== 0 && (e.suspendedLanes |= a & ~(o & ~t));
				}(e, n, s, r, i, a), m2 = null, (n & 335544064) === n ? (h2 = function(e) {
					var t = e.transitionTypes;
					return e.transitionTypes = null, t;
				}(e), r = 10262) : (h2 = null, r = 10256), (t.subtreeFlags & r) !== 0 || (t.flags & r) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, function(e, t) {
					return vt(e, t);
				}(Et, function() {
					return C4(), null;
				})) : (e.callbackNode = null, e.callbackPriority = 0), n0 = !1, r = !!(t.flags & 13878), t.subtreeFlags & 13878 || r) {
					r = E.T, E.T = null, i = D.p, D.p = 2, a = G, G |= 4;
					try {
						rv(e, t, n);
					} finally {
						G = a, D.p = i, E.T = r;
					}
				}
				X = 1, n0 ? p2 = function(e, t, n, r, i, a, o, s, c) {
					var l = t.nodeType === 9 ? t : t.ownerDocument;
					try {
						var u = l.startViewTransition({
							update: function() {
								var t = l.defaultView, n = t.navigation && t.navigation.transition, o = l.fonts.status;
								r();
								var s = [];
								if (o === "loaded" && (lb(l), l.fonts.status === "loading" && s.push(l.fonts.ready)), o = s.length, e !== null) for (var c = e.suspenseyImages, u = 0, d = 0; d < c.length; d++) {
									var f = c[d];
									if (!f.complete) {
										var p = f.getBoundingClientRect();
										if (0 < p.bottom && 0 < p.right && p.top < t.innerHeight && p.left < t.innerWidth) {
											if ((u += mx(f)) > _x) {
												s.length = o;
												break;
											}
											f = new Promise(ub.bind(f)), s.push(f);
										}
									}
								}
								if (0 < s.length) return t = Promise.race([Promise.all(s), new Promise(function(e) {
									return setTimeout(e, 500);
								})]).then(i, i), (n ? Promise.allSettled([n.finished, t]) : t).then(a, a);
								if (i(), n) return n.finished.then(a, a);
								a();
							},
							types: n
						});
						l.__reactViewTransition = u;
						var d = [];
						return u.ready.then(function() {
							for (var e = l.documentElement.getAnimations({ subtree: !0 }), t = 0; t < e.length; t++) {
								var n = e[t], r = n.effect, i = r.pseudoElement;
								if (i != null && i.startsWith("::view-transition")) {
									d.push(n), n = r.getKeyframes();
									for (var a = i = void 0, s = !0, c = 0; c < n.length; c++) {
										var u = n[c], f = u.width;
										if (i === void 0) i = f;
										else if (i !== f) {
											s = !1;
											break;
										}
										if (f = u.height, a === void 0) a = f;
										else if (a !== f) {
											s = !1;
											break;
										}
										delete u.width, delete u.height, u.transform === "none" && delete u.transform;
									}
									s && i !== void 0 && a !== void 0 && (r.setKeyframes(n), (s = getComputedStyle(r.target, r.pseudoElement)).width !== i || s.height !== a) && (s = n[0], s.width = i, s.height = a, s = n[n.length - 1], s.width = i, s.height = a, r.setKeyframes(n));
								}
							}
							o();
						}, function(e) {
							l.__reactViewTransition === u && (l.__reactViewTransition = null);
							try {
								if (typeof e == "object" && e) switch (e.name) {
									case "InvalidStateError": (e.message === "View transition was skipped because document visibility state is hidden." || e.message === "Skipping view transition because document visibility state has become hidden." || e.message === "Skipping view transition because viewport size changed." || e.message === "Transition was aborted because of invalid state") && (e = null);
								}
								e !== null && c(e);
							} finally {
								r(), i(), o();
							}
						}), u.finished.finally(function() {
							for (var e = 0; e < d.length; e++) d[e].cancel();
							l.__reactViewTransition === u && (l.__reactViewTransition = null), s();
						}), u;
					} catch {
						return r(), i(), o(), null;
					}
				}(o, e.containerInfo, h2, v4, y4, _4, b4, C4, g4, null, null) : (v4(), y4(), b4());
			}(e, t, n, s, c, l, f);
		}
	}
	function g4(e) {
		X !== 0 && (0, s2.onRecoverableError)(e, { componentStack: null });
	}
	function _4() {
		X === 3 && (X = 0, Sv(c2, s2), X = 4);
	}
	function v4() {
		if (X === 1) {
			X = 0;
			var e = s2, t = c2, n = l2, r = !!(t.flags & 13878);
			if (t.subtreeFlags & 13878 || r) {
				r = E.T, E.T = null;
				var i = D.p;
				D.p = 2;
				var a = G;
				G |= 4;
				try {
					ev = tv = !1, vv(t, e, n), n = h6;
					var o = bs(e.containerInfo), s = n.focusedElem, c = n.selectionRange;
					if (o !== s && s && s.ownerDocument && ys(s.ownerDocument.documentElement, s)) {
						if (c !== null && xs(s)) {
							var l = c.start, u = c.end;
							if (u === void 0 && (u = l), "selectionStart" in s) s.selectionStart = l, s.selectionEnd = Math.min(u, s.value.length);
							else {
								var d = s.ownerDocument || document, f = d && d.defaultView || window;
								if (f.getSelection) {
									var p = f.getSelection(), m = s.textContent.length, h = Math.min(c.start, m), g = c.end === void 0 ? h : Math.min(c.end, m);
									!p.extend && h > g && (o = g, g = h, h = o);
									var _ = vs(s, h), v = vs(s, g);
									if (_ && v && (p.rangeCount !== 1 || p.anchorNode !== _.node || p.anchorOffset !== _.offset || p.focusNode !== v.node || p.focusOffset !== v.offset)) {
										var y = d.createRange();
										y.setStart(_.node, _.offset), p.removeAllRanges(), h > g ? (p.addRange(y), p.extend(v.node, v.offset)) : (y.setEnd(v.node, v.offset), p.addRange(y));
									}
								}
							}
						}
						for (d = [], p = s; p = p.parentNode;) p.nodeType === 1 && d.push({
							element: p,
							left: p.scrollLeft,
							top: p.scrollTop
						});
						for (typeof s.focus == "function" && s.focus(), s = 0; s < d.length; s++) {
							var b = d[s];
							b.element.scrollLeft = b.left, b.element.scrollTop = b.top;
						}
					}
					o5 = !!m6, h6 = m6 = null;
				} finally {
					G = a, D.p = i, E.T = r;
				}
			}
			e.current = t, X = 2;
		}
	}
	function y4() {
		if (X === 2) {
			X = 0;
			var e = s2, t = c2, n = !!(t.flags & 8772);
			if (t.subtreeFlags & 8772 || n) {
				n = E.T, E.T = null;
				var r = D.p;
				D.p = 2;
				var i = G;
				G |= 4;
				try {
					av(e, t.alternate, t);
				} finally {
					G = i, D.p = r, E.T = n;
				}
			}
			X = 3;
		}
	}
	function b4() {
		if (X === 4 || X === 3) {
			X = 0;
			var e = p2;
			p2 = null, xt();
			var t = s2, n = c2, r = l2, i = f2, a = (r & 335544064) === r ? 10262 : 10256;
			if ((n.subtreeFlags & a) !== 0 || (n.flags & a) !== 0 ? X = 5 : (X = 0, c2 = s2 = null, x4(t, t.pendingLanes)), (a = t.pendingLanes) === 0 && (o2 = null), Tn(r), n = n.stateNode, on && typeof on.onCommitFiberRoot == "function") try {
				on.onCommitFiberRoot(an, n, void 0, (n.current.flags & 128) == 128);
			} catch {}
			if (i !== null) {
				n = E.T, a = D.p, D.p = 2, E.T = null;
				try {
					for (var o = t.onRecoverableError, s = 0; s < i.length; s++) {
						var c = i[s];
						o(c.value, { componentStack: c.stack });
					}
				} finally {
					E.T = n, D.p = a;
				}
			}
			if (i = m2, o = h2, h2 = null, i !== null && (m2 = null, o === null && (o = []), e !== null)) for (c = 0; c < i.length; c++) (n = (0, i[c])(o)) !== void 0 && e.finished.finally(n);
			l2 & 3 && S4(), l3(t), a = t.pendingLanes, r & 261930 && a & 42 ? t === _2 ? g2++ : (g2 = 0, _2 = t) : (g2 = 0, _2 = null), u3(0, !1);
		}
	}
	function x4(e, t) {
		(e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache) != null && (e.pooledCache = null, id(t));
	}
	function S4() {
		return p2 !== null && (p2.skipTransition(), p2 = null), v4(), y4(), b4(), C4();
	}
	function C4() {
		if (X !== 5) return !1;
		var e = s2, t = u2;
		u2 = 0;
		var n = Tn(l2), r = E.T, a = D.p;
		try {
			D.p = 32 > n ? 32 : n, E.T = null, n = d2, d2 = null;
			var o = s2, s = l2;
			if (X = 0, c2 = s2 = null, l2 = 0, G & 6) throw Error(i(331));
			var c = G;
			if (G |= 4, uy(o.current), ny(o, o.current, s, n), G = c, u3(0, !1), on && typeof on.onPostCommitFiberRoot == "function") try {
				on.onPostCommitFiberRoot(an, o);
			} catch {}
			return !0;
		} finally {
			D.p = a, E.T = r, x4(e, t);
		}
	}
	function w4(e, t, n) {
		t = hl(n, t), t = bg(e.stateNode, t, 2), (e = mf(e, t, 2)) !== null && (bn(e, 2), l3(e));
	}
	function Z(e, t, n) {
		if (e.tag === 3) w4(e, e, n);
		else for (; t !== null;) {
			if (t.tag === 3) {
				w4(t, e, n);
				break;
			}
			if (t.tag === 1) {
				var r = t.stateNode;
				if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (o2 === null || !o2.has(r))) {
					e = hl(n, e), n = xg(2), (r = mf(t, n, 2)) !== null && (Sg(n, r, t, e), bn(r, 2), l3(r));
					break;
				}
			}
			t = t.return;
		}
	}
	function T4(e, t, n) {
		var r = e.pingCache;
		if (r === null) {
			r = e.pingCache = new my();
			var i = /* @__PURE__ */ new Set();
			r.set(t, i);
		} else (i = r.get(t)) === void 0 && (i = /* @__PURE__ */ new Set(), r.set(t, i));
		i.has(n) || (vy = !0, i.add(n), e = E4.bind(null, e, t, n), t.then(e, e));
	}
	function E4(e, t, n) {
		var r = e.pingCache;
		r !== null && r.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, K === e && (J & n) === n && (by === 4 || by === 3 && (J & 62914560) === J && 300 > St() - n2 ? G & 2 ? Cy |= n : t4(e, 0) : Cy |= n, Ty === J && (Ty = 0)), l3(e);
	}
	function e3(e, t) {
		t === 0 && (t = vn()), (e = el(e, t)) !== null && (bn(e, t), l3(e));
	}
	function t3(e) {
		var t = e.memoizedState, n = 0;
		t !== null && (n = t.retryLane), e3(e, n);
	}
	function n3(e, t) {
		var n = 0;
		switch (e.tag) {
			case 31:
			case 13:
				var r = e.stateNode, a = e.memoizedState;
				a !== null && (n = a.retryLane);
				break;
			case 19:
				r = e.stateNode;
				break;
			case 22:
				r = e.stateNode._retryCache;
				break;
			default: throw Error(i(314));
		}
		r !== null && r.delete(t), e3(e, n);
	}
	var r3 = null, i3 = null, a3 = !1, o3 = !1, s3 = !1, c3 = 0;
	function l3(e) {
		e !== i3 && e.next === null && (i3 === null ? r3 = i3 = e : i3 = i3.next = e), o3 = !0, a3 || (a3 = !0, E6(function() {
			G & 6 ? vt(wt, d3) : f3();
		}));
	}
	function u3(e, t) {
		if (!s3 && o3) {
			s3 = !0;
			do
				for (var n = !1, r = r3; r !== null;) {
					if (!t) {
						if (e !== 0) {
							var i = r.pendingLanes;
							if (i === 0) var a = 0;
							else {
								var o = r.suspendedLanes, s = r.pingedLanes;
								a = (1 << 31 - cn(42 | e) + 1) - 1, a &= i & ~(o & ~s), a = a & 0xc000095 ? a & 0xc000095 | 1 : a ? a | 2 : 0;
							}
							a !== 0 && (n = !0, h3(r, a));
						} else a = J, !((a = mn(r, r === K ? a : 0, r.cancelPendingCommit !== null || r.timeoutHandle !== -1)) & 3) || hn(r, a) || (n = !0, h3(r, a));
					}
					r = r.next;
				}
			while (n);
			s3 = !1;
		}
	}
	function d3() {
		f3();
	}
	function f3() {
		o3 = a3 = !1;
		var e = 0;
		c3 !== 0 && function() {
			var e = window.event;
			return e && e.type === "popstate" ? e !== x6 && (x6 = e, !0) : (x6 = null, !1);
		}() && (e = c3);
		for (var t = St(), n = null, r = r3; r !== null;) {
			var i = r.next, a = p3(r, t);
			a === 0 ? (r.next = null, n === null ? r3 = i : n.next = i, i === null && (i3 = n)) : (n = r, (e !== 0 || a & 3) && (o3 = !0)), r = i;
		}
		X !== 0 && X !== 5 || u3(e, !1), c3 !== 0 && (c3 = 0);
	}
	function p3(e, t) {
		for (var n = e.suspendedLanes, r = e.pingedLanes, i = e.expirationTimes, a = e.pendingLanes & -62914561; 0 < a;) {
			var o = 31 - cn(a), s = 1 << o, c = i[o];
			c === -1 ? ((s & n) === 0 || (s & r) !== 0) && (i[o] = _n(s, t)) : c <= t && (e.expiredLanes |= s), a &= ~s;
		}
		if (t = K, n = J, n = mn(e, e === t ? n : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r = e.callbackNode, n === 0 || e === t && (Y === 2 || Y === 9) || e.cancelPendingCommit !== null) return r !== null && r !== null && yt(r), e.callbackNode = null, e.callbackPriority = 0;
		if (!(n & 3) || hn(e, n)) {
			if ((t = n & -n) === e.callbackPriority) return t;
			switch (r !== null && yt(r), Tn(n)) {
				case 2:
				case 8:
					n = Tt;
					break;
				case 32:
					n = Et;
					break;
				case 268435456:
					n = tn;
					break;
				default: n = Et;
			}
			return r = m3.bind(null, e), n = vt(n, r), e.callbackPriority = t, e.callbackNode = n, t;
		}
		return r !== null && r !== null && yt(r), e.callbackPriority = 2, e.callbackNode = null, 2;
	}
	function m3(e, t) {
		if (X !== 0 && X !== 5) return e.callbackNode = null, e.callbackPriority = 0, null;
		var n = e.callbackNode;
		if (S4() && e.callbackNode !== n) return null;
		var r = J;
		return (r = mn(e, e === K ? r : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1)) === 0 ? null : (S2(e, r, t), p3(e, St()), e.callbackNode != null && e.callbackNode === n ? m3.bind(null, e) : null);
	}
	function h3(e, t) {
		if (S4()) return null;
		S2(e, t, !0);
	}
	function g3() {
		if (c3 === 0) {
			var e = ld;
			e === 0 && (e = k, !((k <<= 1) & 261888) && (k = 256)), c3 = e;
		}
		return c3;
	}
	function _3(e) {
		return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : bi(e);
	}
	for (var v3 = 0; v3 < mc.length; v3++) {
		var y3 = mc[v3];
		hc(y3.toLowerCase(), "on" + (y3[0].toUpperCase() + y3.slice(1)));
	}
	hc(oc, "onAnimationEnd"), hc(sc, "onAnimationIteration"), hc(cc, "onAnimationStart"), hc("dblclick", "onDoubleClick"), hc("focusin", "onFocus"), hc("focusout", "onBlur"), hc(lc, "onTransitionRun"), hc(uc, "onTransitionStart"), hc(dc, "onTransitionCancel"), hc(fc, "onTransitionEnd"), br("onMouseEnter", ["mouseout", "mouseover"]), br("onMouseLeave", ["mouseout", "mouseover"]), br("onPointerEnter", ["pointerout", "pointerover"]), br("onPointerLeave", ["pointerout", "pointerover"]), yr("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")), yr("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")), yr("onBeforeInput", [
		"compositionend",
		"keypress",
		"textInput",
		"paste"
	]), yr("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" ")), yr("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" ")), yr("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
	var b3 = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), x3 = new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(b3));
	function S3(e, t) {
		t = !!(t & 4);
		for (var n = 0; n < e.length; n++) {
			var r = e[n], i = r.event;
			r = r.listeners;
			e: {
				var a = void 0;
				if (t) for (var o = r.length - 1; 0 <= o; o--) {
					var s = r[o], c = s.instance, l = s.currentTarget;
					if (s = s.listener, c !== a && i.isPropagationStopped()) break e;
					a = s, i.currentTarget = l;
					try {
						a(i);
					} catch (e) {
						bc(e);
					}
					i.currentTarget = null, a = c;
				}
				else for (o = 0; o < r.length; o++) {
					if (s = r[o], c = s.instance, l = s.currentTarget, s = s.listener, c !== a && i.isPropagationStopped()) break e;
					a = s, i.currentTarget = l;
					try {
						a(i);
					} catch (e) {
						bc(e);
					}
					i.currentTarget = null, a = c;
				}
			}
		}
	}
	function Q(e, t) {
		var n = t[ar];
		n === void 0 && (n = t[ar] = /* @__PURE__ */ new Set());
		var r = e + "__bubble";
		n.has(r) || (E3(t, e, 2, !1), n.add(r));
	}
	function C3(e, t, n) {
		var r = 0;
		t && (r |= 4), E3(n, e, r, t);
	}
	var w3 = "_reactListening" + Math.random().toString(36).slice(2);
	function T3(e) {
		if (!e[w3]) {
			e[w3] = !0, _r.forEach(function(t) {
				t !== "selectionchange" && (x3.has(t) || C3(t, !1, e), C3(t, !0, e));
			});
			var t = e.nodeType === 9 ? e : e.ownerDocument;
			t === null || t[w3] || (t[w3] = !0, C3("selectionchange", !1, t));
		}
	}
	function E3(e, t, n, r) {
		switch (p5(t)) {
			case 2:
				var i = s5;
				break;
			case 8:
				i = c5;
				break;
			default: i = l5;
		}
		n = i.bind(null, t, n, e), i = void 0, !ia || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (i = !0), r ? i === void 0 ? e.addEventListener(t, n, !0) : e.addEventListener(t, n, {
			capture: !0,
			passive: i
		}) : i === void 0 ? e.addEventListener(t, n, !1) : e.addEventListener(t, n, { passive: i });
	}
	function e6(e, t, n, r, i) {
		var a = r;
		if (!(t & 1) && !(t & 2) && r !== null) e: for (;;) {
			if (r === null) return;
			var s = r.tag;
			if (s === 3 || s === 4) {
				var c = r.stateNode.containerInfo;
				if (c === i) break;
				if (s === 4) for (s = r.return; s !== null;) {
					var l = s.tag;
					if ((l === 3 || l === 4) && s.stateNode.containerInfo === i) return;
					s = s.return;
				}
				for (; c !== null;) {
					if ((s = fr(c)) === null) return;
					if ((l = s.tag) === 5 || l === 6 || l === 26 || l === 27) {
						r = a = s;
						continue e;
					}
					c = c.parentNode;
				}
			}
			r = r.return;
		}
		ta(function() {
			var r = a, i = Ci(n), s = [];
			e: {
				var c = pc.get(e);
				if (c !== void 0) {
					var l = ha, u = e;
					switch (e) {
						case "keypress": if (ua(n) === 0) break e;
						case "keydown":
						case "keyup":
							l = oo;
							break;
						case "focusin":
							u = "focus", l = wa;
							break;
						case "focusout":
							u = "blur", l = wa;
							break;
						case "beforeblur":
						case "afterblur":
							l = wa;
							break;
						case "click": if (n.button === 2) break e;
						case "auxclick":
						case "dblclick":
						case "mousedown":
						case "mousemove":
						case "mouseup":
						case "mouseout":
						case "mouseover":
						case "contextmenu":
							l = Sa;
							break;
						case "drag":
						case "dragend":
						case "dragenter":
						case "dragexit":
						case "dragleave":
						case "dragover":
						case "dragstart":
						case "drop":
							l = Ca;
							break;
						case "touchcancel":
						case "touchend":
						case "touchmove":
						case "touchstart":
							l = lo;
							break;
						case oc:
						case sc:
						case cc:
							l = Ta;
							break;
						case fc:
							l = uo;
							break;
						case "scroll":
						case "scrollend":
							l = _a;
							break;
						case "wheel":
							l = fo;
							break;
						case "copy":
						case "cut":
						case "paste":
							l = Ea;
							break;
						case "gotpointercapture":
						case "lostpointercapture":
						case "pointercancel":
						case "pointerdown":
						case "pointermove":
						case "pointerout":
						case "pointerover":
						case "pointerup":
							l = so;
							break;
						case "submit":
							l = co;
							break;
						case "toggle":
						case "beforetoggle": l = po;
					}
					var d = !!(t & 4), f = !d && (e === "scroll" || e === "scrollend"), p = d ? c === null ? null : c + "Capture" : c;
					d = [];
					for (var m = r, h; m !== null;) {
						var g = m;
						if (h = g.stateNode, (g = g.tag) !== 5 && g !== 26 && g !== 27 || h === null || p === null || (g = na(m, p)) != null && d.push(t6(m, g, h)), f) break;
						m = m.return;
					}
					0 < d.length && (c = new l(c, u, null, n, i), s.push({
						event: c,
						listeners: d
					}));
				}
			}
			if (!(t & 7)) {
				e: {
					if (l = e === "mouseover" || e === "pointerover", c = e === "mouseout" || e === "pointerout", l && n !== Si && (u = n.relatedTarget || n.fromElement) && (fr(u) || u[ir])) break e;
					(c || l) && (u = i.window === i ? i : (l = i.ownerDocument) ? l.defaultView || l.parentWindow : window, c ? (l = n.relatedTarget || n.toElement, c = r, (l = l ? fr(l) : null) !== null && (f = o(l), d = l.tag, l !== f || d !== 5 && d !== 27 && d !== 6) && (l = null)) : (c = null, l = r), c !== l && (d = Sa, g = "onMouseLeave", p = "onMouseEnter", m = "mouse", (e === "pointerout" || e === "pointerover") && (d = so, g = "onPointerLeave", p = "onPointerEnter", m = "pointer"), f = c == null ? u : mr(c), h = l == null ? u : mr(l), u = new d(g, m + "leave", c, n, i), u.target = f, u.relatedTarget = h, g = null, fr(i) === r && (d = new d(p, m + "enter", l, n, i), d.target = h, d.relatedTarget = f, g = d), f = g, d = c && l ? ne(c, l, r6) : null, c !== null && i6(s, u, c, d, !1), l !== null && f !== null && i6(s, f, l, d, !0)));
				}
				e: {
					if (c = r ? mr(r) : window, (l = c.nodeName && c.nodeName.toLowerCase()) === "select" || l === "input" && c.type === "file") var _ = rs;
					else if (To(c)) {
						if (is) _ = ps;
						else {
							_ = ds;
							var v = us;
						}
					} else !(l = c.nodeName) || l.toLowerCase() !== "input" || c.type !== "checkbox" && c.type !== "radio" ? r && _i(r.elementType) && (_ = rs) : _ = fs;
					if (_ &&= _(e, r)) {
						Eo(s, _, n, i);
						break e;
					}
					v && v(e, c, r);
				}
				switch (v = r ? mr(r) : window, e) {
					case "focusin":
						(To(v) || v.contentEditable === "true") && (Cs = v, ws = r, Ts = null);
						break;
					case "focusout":
						Ts = ws = Cs = null;
						break;
					case "mousedown":
						Es = !0;
						break;
					case "contextmenu":
					case "mouseup":
					case "dragend":
						Es = !1, ec(s, n, i);
						break;
					case "selectionchange": if (Ss) break;
					case "keydown":
					case "keyup": ec(s, n, i);
				}
				var y;
				if (ho) e: {
					switch (e) {
						case "compositionstart":
							var b = "onCompositionStart";
							break e;
						case "compositionend":
							b = "onCompositionEnd";
							break e;
						case "compositionupdate":
							b = "onCompositionUpdate";
							break e;
					}
					b = void 0;
				}
				else Co ? xo(e, n) && (b = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (b = "onCompositionStart");
				b && (vo && n.locale !== "ko" && (Co || b !== "onCompositionStart" ? b === "onCompositionEnd" && Co && (y = la()) : (oa = i, sa = "value" in oa ? oa.value : oa.textContent, Co = !0)), v = n6(r, b), 0 < v.length && (b = new eo(b, e, null, n, i), s.push({
					event: b,
					listeners: v
				}), (y || (y = So(n)) !== null) && (b.data = y))), (y = _o ? function(e, t) {
					switch (e) {
						case "compositionend": return So(t);
						case "keypress": return t.which === 32 ? (bo = !0, yo) : null;
						case "textInput": return (e = t.data) === yo && bo ? null : e;
						default: return null;
					}
				}(e, n) : function(e, t) {
					if (Co) return e === "compositionend" || !ho && xo(e, t) ? (e = la(), ca = sa = oa = null, Co = !1, e) : null;
					switch (e) {
						case "paste": return null;
						case "keypress":
							if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
								if (t.char && 1 < t.char.length) return t.char;
								if (t.which) return String.fromCharCode(t.which);
							}
							return null;
						case "compositionend": return vo && t.locale !== "ko" ? null : t.data;
						default: return null;
					}
				}(e, n)) && (b = n6(r, "onBeforeInput"), 0 < b.length && (v = new eo("onBeforeInput", "beforeinput", null, n, i), s.push({
					event: v,
					listeners: b
				}), v.data = y)), function(e, t, n, r, i) {
					if (t === "submit" && n && n.stateNode === i) {
						var a = _3((i[rr] || null).action), o = r.submitter;
						o && (t = (t = o[rr] || null) ? _3(t.formAction) : o.getAttribute("formAction")) !== null && (a = t, o = null);
						var s = new ha("action", "action", null, r, i);
						e.push({
							event: s,
							listeners: [{
								instance: null,
								listener: function() {
									if (r.defaultPrevented) {
										if (c3 !== 0) {
											var e = new FormData(i, o);
											yh(n, {
												pending: !0,
												data: e,
												method: i.method,
												action: a
											}, null, e);
										}
									} else typeof a == "function" && (s.preventDefault(), e = new FormData(i, o), yh(n, {
										pending: !0,
										data: e,
										method: i.method,
										action: a
									}, a, e));
								},
								currentTarget: i
							}]
						});
					}
				}(s, e, r, n, i);
			}
			S3(s, t);
		});
	}
	function t6(e, t, n) {
		return {
			instance: e,
			listener: t,
			currentTarget: n
		};
	}
	function n6(e, t) {
		for (var n = t + "Capture", r = []; e !== null;) {
			var i = e, a = i.stateNode;
			if ((i = i.tag) !== 5 && i !== 26 && i !== 27 || a === null || ((i = na(e, n)) != null && r.unshift(t6(e, i, a)), (i = na(e, t)) != null && r.push(t6(e, i, a))), e.tag === 3) return r;
			e = e.return;
		}
		return [];
	}
	function r6(e) {
		if (e === null) return null;
		do
			e = e.return;
		while (e && e.tag !== 5 && e.tag !== 27);
		return e || null;
	}
	function i6(e, t, n, r, i) {
		for (var a = t._reactName, o = []; n !== null && n !== r;) {
			var s = n, c = s.alternate, l = s.stateNode;
			if (s = s.tag, c !== null && c === r) break;
			s !== 5 && s !== 26 && s !== 27 || l === null || (c = l, i ? (l = na(n, a)) != null && o.unshift(t6(n, l, c)) : i || (l = na(n, a)) != null && o.push(t6(n, l, c))), n = n.return;
		}
		o.length !== 0 && e.push({
			event: t,
			listeners: o
		});
	}
	var a6 = /\r\n?/g, o6 = /\u0000|\uFFFD/g;
	function s6(e) {
		return (typeof e == "string" ? e : "" + e).replace(a6, "\n").replace(o6, "");
	}
	function c6(e, t) {
		return t = s6(t), s6(e) === t;
	}
	function $(e, t, n, r, a, o) {
		switch (n) {
			case "children":
				if (typeof r == "string") t === "body" || t === "textarea" && r === "" || pi(e, r);
				else if (typeof r == "number" || typeof r == "bigint") t !== "body" && pi(e, "" + r);
				else return;
				break;
			case "className":
				Er(e, "class", r);
				break;
			case "tabIndex":
				Er(e, "tabindex", r);
				break;
			case "dir":
			case "role":
			case "viewBox":
			case "width":
			case "height":
				Er(e, n, r);
				break;
			case "style":
				gi(e, r, o);
				return;
			case "data": if (t !== "object") {
				Er(e, "data", r);
				break;
			}
			case "src":
			case "href":
				if (r === "" && (t !== "a" || n !== "href") || r == null || typeof r == "function" || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = bi(r), e.setAttribute(n, r);
				break;
			case "action":
			case "formAction":
				if (typeof r == "function") {
					e.setAttribute(n, "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");
					break;
				}
				if (typeof o == "function" && (n === "formAction" ? (t !== "input" && $(e, t, "name", a.name, a, null), $(e, t, "formEncType", a.formEncType, a, null), $(e, t, "formMethod", a.formMethod, a, null), $(e, t, "formTarget", a.formTarget, a, null)) : ($(e, t, "encType", a.encType, a, null), $(e, t, "method", a.method, a, null), $(e, t, "target", a.target, a, null))), r == null || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = bi(r), e.setAttribute(n, r);
				break;
			case "onClick":
				r != null && (e.onclick = xi);
				return;
			case "onScroll":
				r != null && Q("scroll", e);
				return;
			case "onScrollEnd":
				r != null && Q("scrollend", e);
				return;
			case "dangerouslySetInnerHTML":
				if (r != null) {
					if (typeof r != "object" || !("__html" in r)) throw Error(i(61));
					if ((n = r.__html) != null) {
						if (a.children != null) throw Error(i(60));
						o?.__html !== n && (e.innerHTML = n);
					}
				}
				break;
			case "multiple":
				e.multiple = r && typeof r != "function" && typeof r != "symbol";
				break;
			case "muted":
				e.muted = r && typeof r != "function" && typeof r != "symbol";
				break;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "defaultValue":
			case "defaultChecked":
			case "innerHTML":
			case "ref":
			case "autoFocus": break;
			case "xlinkHref":
				if (r == null || typeof r == "function" || typeof r == "boolean" || typeof r == "symbol") {
					e.removeAttribute("xlink:href");
					break;
				}
				n = bi(r), e.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", n);
				break;
			case "contentEditable":
			case "spellCheck":
			case "draggable":
			case "value":
			case "autoReverse":
			case "externalResourcesRequired":
			case "focusable":
			case "preserveAlpha":
				r != null && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, r) : e.removeAttribute(n);
				break;
			case "inert":
			case "allowFullScreen":
			case "async":
			case "autoPlay":
			case "controls":
			case "credentialless":
			case "default":
			case "defer":
			case "disabled":
			case "disablePictureInPicture":
			case "disableRemotePlayback":
			case "formNoValidate":
			case "hidden":
			case "loop":
			case "noModule":
			case "noValidate":
			case "open":
			case "playsInline":
			case "readOnly":
			case "required":
			case "reversed":
			case "scoped":
			case "seamless":
			case "itemScope":
				r && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, "") : e.removeAttribute(n);
				break;
			case "capture":
			case "download":
				!0 === r ? e.setAttribute(n, "") : !1 !== r && r != null && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, r) : e.removeAttribute(n);
				break;
			case "cols":
			case "rows":
			case "size":
			case "span":
				r != null && typeof r != "function" && typeof r != "symbol" && !isNaN(r) && 1 <= r ? e.setAttribute(n, r) : e.removeAttribute(n);
				break;
			case "rowSpan":
			case "start":
				r == null || typeof r == "function" || typeof r == "symbol" || isNaN(r) ? e.removeAttribute(n) : e.setAttribute(n, r);
				break;
			case "popover":
				Q("beforetoggle", e), Q("toggle", e), Tr(e, "popover", r);
				break;
			case "xlinkActuate":
				ei(e, "http://www.w3.org/1999/xlink", "xlink:actuate", r);
				break;
			case "xlinkArcrole":
				ei(e, "http://www.w3.org/1999/xlink", "xlink:arcrole", r);
				break;
			case "xlinkRole":
				ei(e, "http://www.w3.org/1999/xlink", "xlink:role", r);
				break;
			case "xlinkShow":
				ei(e, "http://www.w3.org/1999/xlink", "xlink:show", r);
				break;
			case "xlinkTitle":
				ei(e, "http://www.w3.org/1999/xlink", "xlink:title", r);
				break;
			case "xlinkType":
				ei(e, "http://www.w3.org/1999/xlink", "xlink:type", r);
				break;
			case "xmlBase":
				ei(e, "http://www.w3.org/XML/1998/namespace", "xml:base", r);
				break;
			case "xmlLang":
				ei(e, "http://www.w3.org/XML/1998/namespace", "xml:lang", r);
				break;
			case "xmlSpace":
				ei(e, "http://www.w3.org/XML/1998/namespace", "xml:space", r);
				break;
			case "is":
				Tr(e, "is", r);
				break;
			case "innerText":
			case "textContent": return;
			default: if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") n = vi.get(n) || n, Tr(e, n, r);
			else return;
		}
		j = !0;
	}
	function l6(e, t, n, r, a, o) {
		switch (n) {
			case "style":
				gi(e, r, o);
				return;
			case "dangerouslySetInnerHTML":
				if (r != null) {
					if (typeof r != "object" || !("__html" in r)) throw Error(i(61));
					if ((n = r.__html) != null) {
						if (a.children != null) throw Error(i(60));
						o?.__html !== n && (e.innerHTML = n);
					}
				}
				break;
			case "children":
				if (typeof r == "string") pi(e, r);
				else if (typeof r == "number" || typeof r == "bigint") pi(e, "" + r);
				else return;
				break;
			case "onScroll":
				r != null && Q("scroll", e);
				return;
			case "onScrollEnd":
				r != null && Q("scrollend", e);
				return;
			case "onClick":
				r != null && (e.onclick = xi);
				return;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "innerHTML":
			case "ref":
			case "innerText":
			case "textContent": return;
			default:
				if (!vr.hasOwnProperty(n)) e: {
					if (n[0] === "o" && n[1] === "n" && (a = n.endsWith("Capture"), o = n.slice(2, a ? n.length - 7 : void 0), t = e[rr] || null, typeof (t = t == null ? null : t[n]) == "function" && e.removeEventListener(o, t, a), typeof r == "function")) {
						typeof t != "function" && t !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(o, r, a);
						break e;
					}
					j = !0, n in e ? e[n] = r : !0 === r ? e.setAttribute(n, "") : Tr(e, n, r);
				}
				return;
		}
		j = !0;
	}
	function u6(e, t, n) {
		switch (t) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "img":
				Q("error", e), Q("load", e);
				var r = !1, a = !1, o;
				for (o in n) if (n.hasOwnProperty(o)) {
					var s = n[o];
					if (s != null) switch (o) {
						case "src":
							r = !0;
							break;
						case "srcSet":
							a = !0;
							break;
						case "children":
						case "dangerouslySetInnerHTML": throw Error(i(137, t));
						default: $(e, t, o, s, n, null);
					}
				}
				a && $(e, t, "srcSet", n.srcSet, n, null), r && $(e, t, "src", n.src, n, null);
				return;
			case "input":
				Q("invalid", e);
				var c = o = s = a = null, l = null, u = null;
				for (r in n) if (n.hasOwnProperty(r)) {
					var d = n[r];
					if (d != null) switch (r) {
						case "name":
							a = d;
							break;
						case "type":
							s = d;
							break;
						case "checked":
							l = d;
							break;
						case "defaultChecked":
							u = d;
							break;
						case "value":
							o = d;
							break;
						case "defaultValue":
							c = d;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (d != null) throw Error(i(137, t));
							break;
						default: $(e, t, r, d, n, null);
					}
				}
				ci(e, o, c, l, u, s, a, !1);
				return;
			case "select":
				for (a in Q("invalid", e), r = s = o = null, n) if (n.hasOwnProperty(a) && (c = n[a]) != null) switch (a) {
					case "value":
						o = c;
						break;
					case "defaultValue":
						s = c;
						break;
					case "multiple": r = c;
					default: $(e, t, a, c, n, null);
				}
				t = o, n = s, e.multiple = !!r, t == null ? n != null && ui(e, !!r, n, !0) : ui(e, !!r, t, !1);
				return;
			case "textarea":
				for (s in Q("invalid", e), o = a = r = null, n) if (n.hasOwnProperty(s) && (c = n[s]) != null) switch (s) {
					case "value":
						r = c;
						break;
					case "defaultValue":
						a = c;
						break;
					case "children":
						o = c;
						break;
					case "dangerouslySetInnerHTML":
						if (c != null) throw Error(i(91));
						break;
					default: $(e, t, s, c, n, null);
				}
				fi(e, r, a, o);
				return;
			case "option":
				for (l in n) n.hasOwnProperty(l) && (r = n[l]) != null && (l === "selected" ? e.selected = r && typeof r != "function" && typeof r != "symbol" : $(e, t, l, r, n, null));
				return;
			case "dialog":
				Q("beforetoggle", e), Q("toggle", e), Q("cancel", e), Q("close", e);
				break;
			case "iframe":
			case "object":
				Q("load", e);
				break;
			case "video":
			case "audio":
				for (r = 0; r < b3.length; r++) Q(b3[r], e);
				break;
			case "image":
				Q("error", e), Q("load", e);
				break;
			case "details":
				Q("toggle", e);
				break;
			case "embed":
			case "source":
			case "link": Q("error", e), Q("load", e);
			case "area":
			case "base":
			case "br":
			case "col":
			case "hr":
			case "keygen":
			case "meta":
			case "param":
			case "track":
			case "wbr":
			case "menuitem":
				for (u in n) if (n.hasOwnProperty(u) && (r = n[u]) != null) switch (u) {
					case "children":
					case "dangerouslySetInnerHTML": throw Error(i(137, t));
					default: $(e, t, u, r, n, null);
				}
				return;
			default: if (_i(t)) {
				for (d in n) n.hasOwnProperty(d) && (r = n[d]) !== void 0 && l6(e, t, d, r, n, void 0);
				return;
			}
		}
		for (c in n) n.hasOwnProperty(c) && (r = n[c]) != null && $(e, t, c, r, n, null);
	}
	var d6 = {};
	function f6(e, t, n, r) {
		switch (t) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "input":
				var a = null, o = null, s = null, c = null, l = null, u = null, d = null;
				for (m in n) {
					var f = n[m];
					if (n.hasOwnProperty(m) && f != null) switch (m) {
						case "checked":
						case "value": break;
						case "defaultValue": l = f;
						default: r.hasOwnProperty(m) || $(e, t, m, null, r, f);
					}
				}
				for (var p in r) {
					var m = r[p];
					if (f = n[p], r.hasOwnProperty(p) && (m != null || f != null)) switch (p) {
						case "type":
							m !== f && (j = !0), o = m;
							break;
						case "name":
							m !== f && (j = !0), a = m;
							break;
						case "checked":
							m !== f && (j = !0), u = m;
							break;
						case "defaultChecked":
							m !== f && (j = !0), d = m;
							break;
						case "value":
							m !== f && (j = !0), s = m;
							break;
						case "defaultValue":
							m !== f && (j = !0), c = m;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (m != null) throw Error(i(137, t));
							break;
						default: m !== f && $(e, t, p, m, r, f);
					}
				}
				si(e, s, c, l, u, d, o, a);
				return;
			case "select":
				for (o in m = s = c = p = null, n) if (l = n[o], n.hasOwnProperty(o) && l != null) switch (o) {
					case "value": break;
					case "multiple": m = l;
					default: r.hasOwnProperty(o) || $(e, t, o, null, r, l);
				}
				for (a in r) if (o = r[a], l = n[a], r.hasOwnProperty(a) && (o != null || l != null)) switch (a) {
					case "value":
						o !== l && (j = !0), p = o;
						break;
					case "defaultValue":
						o !== l && (j = !0), c = o;
						break;
					case "multiple": o !== l && (j = !0), s = o;
					default: o !== l && $(e, t, a, o, r, l);
				}
				t = c, n = s, r = m, p == null ? !!r != !!n && (t == null ? ui(e, !!n, n ? [] : "", !1) : ui(e, !!n, t, !0)) : ui(e, !!n, p, !1);
				return;
			case "textarea":
				for (c in m = p = null, n) if (a = n[c], n.hasOwnProperty(c) && a != null && !r.hasOwnProperty(c)) switch (c) {
					case "value":
					case "children": break;
					default: $(e, t, c, null, r, a);
				}
				for (s in r) if (a = r[s], o = n[s], r.hasOwnProperty(s) && (a != null || o != null)) switch (s) {
					case "value":
						a !== o && (j = !0), p = a;
						break;
					case "defaultValue":
						a !== o && (j = !0), m = a;
						break;
					case "children": break;
					case "dangerouslySetInnerHTML":
						if (a != null) throw Error(i(91));
						break;
					default: a !== o && $(e, t, s, a, r, o);
				}
				di(e, p, m);
				return;
			case "option":
				for (var h in n) p = n[h], n.hasOwnProperty(h) && p != null && !r.hasOwnProperty(h) && (h === "selected" ? e.selected = !1 : $(e, t, h, null, r, p));
				for (l in r) p = r[l], m = n[l], r.hasOwnProperty(l) && p !== m && (p != null || m != null) && (l === "selected" ? (p !== m && (j = !0), e.selected = p && typeof p != "function" && typeof p != "symbol") : $(e, t, l, p, r, m));
				return;
			case "img":
			case "link":
			case "area":
			case "base":
			case "br":
			case "col":
			case "embed":
			case "hr":
			case "keygen":
			case "meta":
			case "param":
			case "source":
			case "track":
			case "wbr":
			case "menuitem":
				for (var g in n) p = n[g], n.hasOwnProperty(g) && p != null && !r.hasOwnProperty(g) && $(e, t, g, null, r, p);
				for (u in r) if (p = r[u], m = n[u], r.hasOwnProperty(u) && p !== m && (p != null || m != null)) switch (u) {
					case "children":
					case "dangerouslySetInnerHTML":
						if (p != null) throw Error(i(137, t));
						break;
					default: $(e, t, u, p, r, m);
				}
				return;
			default: if (_i(t)) {
				for (var _ in n) p = n[_], n.hasOwnProperty(_) && p !== void 0 && !r.hasOwnProperty(_) && l6(e, t, _, void 0, r, p);
				for (d in r) p = r[d], m = n[d], !r.hasOwnProperty(d) || p === m || p === void 0 && m === void 0 || l6(e, t, d, p, r, m);
				return;
			}
		}
		for (var v in n) p = n[v], n.hasOwnProperty(v) && p != null && !r.hasOwnProperty(v) && $(e, t, v, null, r, p);
		for (f in r) p = r[f], m = n[f], !r.hasOwnProperty(f) || p === m || p == null && m == null || $(e, t, f, p, r, m);
	}
	function p6(e) {
		switch (e) {
			case "css":
			case "script":
			case "font":
			case "img":
			case "image":
			case "input":
			case "link": return !0;
			default: return !1;
		}
	}
	var m6 = null, h6 = null;
	function g6(e) {
		return e.nodeType === 9 ? e : e.ownerDocument;
	}
	function _6(e) {
		switch (e) {
			case "http://www.w3.org/2000/svg": return 1;
			case "http://www.w3.org/1998/Math/MathML": return 2;
			default: return 0;
		}
	}
	function v6(e, t) {
		if (e === 0) switch (t) {
			case "svg": return 1;
			case "math": return 2;
			default: return 0;
		}
		return e === 1 && t === "foreignObject" ? 0 : e;
	}
	function y6(e, t, n, r) {
		return n = g6(n).createElement(e), n[nr] = r, n[rr] = t, u6(n, e, t), A(n), n;
	}
	function b6(e, t) {
		return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
	}
	var x6 = null, S6 = typeof setTimeout == "function" ? setTimeout : void 0, C6 = typeof clearTimeout == "function" ? clearTimeout : void 0, w6 = typeof Promise == "function" ? Promise : void 0, T6 = typeof requestAnimationFrame == "function" ? requestAnimationFrame : S6, E6 = typeof queueMicrotask == "function" ? queueMicrotask : w6 === void 0 ? S6 : function(e) {
		return w6.resolve(null).then(e).catch(eb);
	};
	function eb(e) {
		setTimeout(function() {
			throw e;
		});
	}
	function tb(e) {
		return e === "head";
	}
	function nb(e, t) {
		var n = t, r = 0;
		do {
			var i = n.nextSibling;
			if (e.removeChild(n), i && i.nodeType === 8) {
				if ((n = i.data) === "/$" || n === "/&") {
					if (r === 0) {
						e.removeChild(i), i7(t);
						return;
					}
					r--;
				} else if (n === "$" || n === "$?" || n === "$~" || n === "$!" || n === "&") r++;
				else if (n === "html") v8(e.ownerDocument.documentElement);
				else if (n === "head") {
					n = e.ownerDocument.head, v8(n);
					for (var a = n.firstChild; a;) {
						var o = a.nextSibling, s = a.nodeName;
						a[lr] || s === "SCRIPT" || s === "STYLE" || s === "LINK" && a.rel.toLowerCase() === "stylesheet" || n.removeChild(a), a = o;
					}
				} else n === "body" && v8(e.ownerDocument.body);
			}
			n = i;
		} while (n);
		i7(t);
	}
	function rb(e, t) {
		var n = e;
		e = 0;
		do {
			var r = n.nextSibling;
			if (n.nodeType === 1 ? t ? (n._stashedDisplay = n.style.display, n.style.display = "none") : (n.style.display = n._stashedDisplay || "", n.getAttribute("style") === "" && n.removeAttribute("style")) : n.nodeType === 3 && (t ? (n._stashedText = n.nodeValue, n.nodeValue = "") : n.nodeValue = n._stashedText || ""), r && r.nodeType === 8) {
				if ((n = r.data) === "/$") {
					if (e === 0) break;
					e--;
				} else n !== "$" && n !== "$?" && n !== "$~" && n !== "$!" || e++;
			}
			n = r;
		} while (n);
	}
	function ib(e, t, n) {
		if (t = CSS.escape(t) === t ? t : "r-" + btoa(t).replace(/=/g, ""), e.style.viewTransitionName = t, n != null && (e.style.viewTransitionClass = n), (n = getComputedStyle(e)).display === "inline") {
			if ((t = e.getClientRects()).length === 1) var r = 1;
			else for (var i = r = 0; i < t.length; i++) {
				var a = t[i];
				0 < a.width && 0 < a.height && r++;
			}
			r === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + n.paddingTop, e.marginBottom = "-" + n.paddingBottom);
		}
	}
	function ab(e, t) {
		e = e.style, t = t.style;
		var n = t == null ? null : t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null;
		e.viewTransitionName = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), n = t == null ? null : t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null, e.viewTransitionClass = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (n = t.display, e.display = n == null || typeof n == "boolean" ? "" : n, (n = t.margin) == null ? (n = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = n == null || typeof n == "boolean" ? "" : n, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t) : e.margin = n));
	}
	function ob(e, t, n) {
		return n = n.ownerDocument.defaultView, {
			rect: e,
			abs: t.position === "absolute" || t.position === "fixed",
			clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
			view: 0 <= e.bottom && 0 <= e.right && e.top <= n.innerHeight && e.left <= n.innerWidth
		};
	}
	function sb(e) {
		return ob(e.getBoundingClientRect(), getComputedStyle(e), e);
	}
	function cb(e) {
		var t = e.getBoundingClientRect();
		t = new DOMRect(t.x + 2e4, t.y + 2e4, t.width, t.height);
		var n = getComputedStyle(e);
		return ob(t, n, e);
	}
	function lb(e) {
		return e.documentElement.clientHeight;
	}
	function ub(e) {
		this.addEventListener("load", e), this.addEventListener("error", e);
	}
	function db(e, t) {
		this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
	}
	function fb(e) {
		return {
			name: e,
			group: new db("group", e),
			imagePair: new db("image-pair", e),
			old: new db("old", e),
			new: new db("new", e)
		};
	}
	function pb(e) {
		this._fragmentFiber = e, this._observers = this._eventListeners = null;
	}
	function mb(e, t, n, r) {
		return y(e).addEventListener(t, n, r), !1;
	}
	function hb(e, t, n, r) {
		return y(e).removeEventListener(t, n, r), !1;
	}
	function gb(e) {
		return e != null && typeof e != "boolean" && (!0 === e.once || e.signal instanceof AbortSignal) ? {
			capture: e.capture,
			passive: e.passive
		} : e;
	}
	function _b(e) {
		return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
	}
	function vb(e, t, n, r) {
		if (e.length === 0) return -1;
		r = _b(r);
		for (var i = 0; i < e.length; i++) {
			var a = e[i];
			if (a.type === t && a.listener === n && _b(a.optionsOrUseCapture) === r) return i;
		}
		return -1;
	}
	function yb(e, t) {
		return e.tag !== 6 && (e = y(e), function(e, t) {
			function n() {
				r = !0;
			}
			if (e.ownerDocument.activeElement === e) return !0;
			var r = !1;
			try {
				e.ownerDocument.addEventListener("focus", n, !0), (e.focus || HTMLElement.prototype.focus).call(e, t);
			} finally {
				e.ownerDocument.removeEventListener("focus", n, !0);
			}
			return r;
		}(e, t));
	}
	function bb(e, t) {
		return t.push(e), !1;
	}
	function xb(e, t) {
		return e.tag === 6 ? !1 : (e = y(e)) === t || e.contains(t) ? (t.blur(), !0) : !1;
	}
	function Sb(e, t) {
		return e.tag === 6 || (e = y(e), t.observe(e)), !1;
	}
	db.prototype.animate = function(e, t) {
		return t = typeof t == "number" ? { duration: t } : C({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
	}, db.prototype.getAnimations = function() {
		for (var e = this._scope, t = this._selector, n = e.getAnimations({ subtree: !0 }), r = [], i = 0; i < n.length; i++) {
			var a = n[i].effect;
			a !== null && a.target === e && a.pseudoElement === t && r.push(n[i]);
		}
		return r;
	}, db.prototype.getComputedStyle = function() {
		return getComputedStyle(this._scope, this._selector);
	}, pb.prototype.addEventListener = function(e, t, n) {
		var r = null, i = null;
		if (!(n != null && typeof n != "boolean" && (r = n.signal || null) !== null && r.aborted)) {
			this._eventListeners === null && (this._eventListeners = []);
			var a = this._eventListeners;
			if (vb(a, e, t, n) === -1) {
				var o = this, s = t;
				n != null && typeof n != "boolean" && !0 === n.once && (s = function(r) {
					o.removeEventListener(e, t, n), typeof t == "function" ? t.call(this, r) : t.handleEvent(r);
				}), r !== null && (i = o.removeEventListener.bind(o, e, t, n), r.addEventListener("abort", i, { once: !0 }), i = r.removeEventListener.bind(r, "abort", i)), r = gb(n), a.push({
					type: e,
					listener: t,
					optionsOrUseCapture: n,
					attachedListener: s,
					cleanup: i
				}), p(this._fragmentFiber.child, !1, mb, e, s, r);
			}
			this._eventListeners = a;
		}
	}, pb.prototype.removeEventListener = function(e, t, n) {
		var r = this._eventListeners;
		if (r !== null && (t = vb(r, e, t, n)) !== -1) {
			var i = r[t];
			n = i.attachedListener;
			var a = i.cleanup;
			i = gb(i.optionsOrUseCapture), p(this._fragmentFiber.child, !1, hb, e, n, i), r.splice(t, 1), a !== null && a();
		}
	}, pb.prototype.dispatchEvent = function(e) {
		var t = h(this._fragmentFiber);
		if (t === null) return !0;
		t = y(t);
		var n = this._eventListeners;
		if (n !== null && 0 < n.length || !e.bubbles) {
			var r = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
			if (n) for (var i = 0; i < n.length; i++) {
				var a = n[i];
				r.addEventListener(a.type, a.attachedListener, gb(a.optionsOrUseCapture));
			}
			if (t.appendChild(r), e = r.dispatchEvent(e), n) for (i = 0; i < n.length; i++) a = n[i], r.removeEventListener(a.type, a.attachedListener, gb(a.optionsOrUseCapture));
			return t.removeChild(r), e;
		}
		return t.dispatchEvent(e);
	}, pb.prototype.focus = function(e) {
		p(this._fragmentFiber.child, !0, yb, e, void 0, void 0);
	}, pb.prototype.focusLast = function(e) {
		var t = [];
		p(this._fragmentFiber.child, !0, bb, t, void 0, void 0);
		for (var n = t.length - 1; 0 <= n && !yb(t[n], e); n--);
	}, pb.prototype.blur = function() {
		var e = h(this._fragmentFiber);
		e !== null && (e = y(e), (e = g6(e).activeElement) !== null && p(this._fragmentFiber.child, !1, xb, e, void 0, void 0));
	}, pb.prototype.observeUsing = function(e) {
		this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), p(this._fragmentFiber.child, !1, Sb, e, void 0, void 0);
	}, pb.prototype.unobserveUsing = function(e) {
		var t = this._observers;
		if (t !== null && t.has(e)) {
			t.delete(e), p(this._fragmentFiber.child, !1, Cb, e, void 0, void 0);
			for (var n = t = 0; n < wb.length; n++) {
				var r = wb[n];
				r.fragmentInstance === this && r.observer === e ? e.unobserve(r.instance) : wb[t++] = r;
			}
			wb.length = t;
		}
	};
	function Cb(e, t) {
		return e.tag === 6 || (e = y(e), t.unobserve(e)), !1;
	}
	var wb = [], Tb = !1;
	function Eb(e, t) {
		if (e.tag === 6) {
			e = e.stateNode;
			var n = e.ownerDocument.createRange();
			n.selectNodeContents(e), t.push.apply(t, n.getClientRects());
		} else e = y(e), t.push.apply(t, e.getClientRects());
		return !1;
	}
	function e8(e, t) {
		var n = e.ownerDocument.createRange();
		n.selectNodeContents(e), e = n.getBoundingClientRect(), window.scrollTo(window.scrollX + e.left, t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight);
	}
	pb.prototype.getClientRects = function() {
		var e = [];
		return p(this._fragmentFiber.child, !1, Eb, e, void 0, void 0), e;
	}, pb.prototype.getRootNode = function(e) {
		var t = h(this._fragmentFiber);
		return t === null ? this : y(t).getRootNode(e);
	}, pb.prototype.compareDocumentPosition = function(e) {
		var t = h(this._fragmentFiber);
		if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
		var n = [];
		p(this._fragmentFiber.child, !1, bb, n, void 0, void 0);
		var r = y(t);
		if (n.length === 0) {
			if (n = r, g(this._fragmentFiber)) {
				e: {
					for (t = this._fragmentFiber.return; t !== null;) {
						if (t.tag === 4) {
							t = t.stateNode.containerInfo;
							break e;
						}
						if (t.tag === 3 || t.tag === 5 || t.tag === 27) break;
						t = t.return;
					}
					t = null;
				}
				t != null && (n = t);
			}
			t = this._fragmentFiber;
			var i = r = n.compareDocumentPosition(e);
			return n === e ? i = Node.DOCUMENT_POSITION_CONTAINS : r & Node.DOCUMENT_POSITION_CONTAINED_BY && ((n = _(t)[1]) === null ? i = Node.DOCUMENT_POSITION_PRECEDING : (e = y(n).compareDocumentPosition(e), i = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), i |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
		}
		t = y(n[0]), i = y(n[n.length - 1]);
		var a = g(this._fragmentFiber) ? t.parentElement : r;
		if (a == null) return Node.DOCUMENT_POSITION_DISCONNECTED;
		r = a.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, a = a.compareDocumentPosition(i) & Node.DOCUMENT_POSITION_CONTAINED_BY;
		var o = t.compareDocumentPosition(e), s = i.compareDocumentPosition(e), c = o & Node.DOCUMENT_POSITION_CONTAINED_BY || s & Node.DOCUMENT_POSITION_CONTAINED_BY;
		return s = r && a && o & Node.DOCUMENT_POSITION_FOLLOWING && s & Node.DOCUMENT_POSITION_PRECEDING, (t = r && t === e || a && i === e || c || s ? Node.DOCUMENT_POSITION_CONTAINED_BY : !r && t === e || !a && i === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : o) & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || function(e, t, n, r, i) {
			var a = fr(i);
			if (e & Node.DOCUMENT_POSITION_CONTAINED_BY) {
				if (n = !!a) e: {
					for (; a !== null;) {
						if (a.tag === 7 && (a === t || a.alternate === t)) {
							n = !0;
							break e;
						}
						a = a.return;
					}
					n = !1;
				}
				return n;
			}
			if (e & Node.DOCUMENT_POSITION_CONTAINS) {
				if (a === null) return a = i.ownerDocument, i === a || i === a.documentElement || i === a.body;
				e: {
					for (a = t, t = h(t); a !== null;) {
						if (!(a.tag !== 5 && a.tag !== 3 && a.tag !== 27 || a !== t && a.alternate !== t)) {
							a = !0;
							break e;
						}
						a = a.return;
					}
					a = !1;
				}
				return a;
			}
			return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!a) && !(t = a === n) && ((t = ne(n, a, S)) === null ? t = !1 : (p(t, !0, te, a, n), a = b, b = null, t = a !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!a) && !(t = a === r) && ((t = ne(r, a, S)) === null ? t = !1 : (p(t, !0, x, a, r), a = b, ee = b = null, t = a !== null)), t) : !1;
		}(t, this._fragmentFiber, n[0], n[n.length - 1], e) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
	}, pb.prototype.scrollIntoView = function(e) {
		if (typeof e == "object") throw Error(i(566));
		var t = [];
		p(this._fragmentFiber.child, !1, bb, t, void 0, void 0);
		var n = !1 !== e;
		if (t.length === 0) {
			var r = _(this._fragmentFiber);
			if ((r = n ? r[1] || r[0] || h(this._fragmentFiber) : r[0] || r[1]) === null) return;
			if (r.tag === 6) {
				e = y(r), e8(e, n);
				return;
			}
			if ((r = y(r)).nodeType !== 9) {
				if (r.nodeType === 11) {
					(n = "host" in r ? r.host : null) !== null && n.scrollIntoView(e);
					return;
				}
				r.scrollIntoView(e);
			}
		}
		for (r = n ? t.length - 1 : 0; r !== (n ? -1 : t.length);) {
			var a = t[r];
			a.tag === 6 ? (a = y(a), e8(a, n)) : y(a).scrollIntoView(e), r += n ? -1 : 1;
		}
	};
	function t8(e, t) {
		return e = y(e), n8(e, t), !1;
	}
	function n8(e, t) {
		e.reactFragments ??= /* @__PURE__ */ new Set(), e.reactFragments.add(t);
	}
	function r8(e, t) {
		var n = t._eventListeners;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = n[r];
			e.addEventListener(i.type, i.attachedListener, gb(i.optionsOrUseCapture));
		}
		e.nodeType !== 3 && ((n = t._observers) !== null && n.forEach(function(n) {
			for (var r = 0, i = 0; i < wb.length; i++) {
				var a = wb[i];
				(a.fragmentInstance !== t || a.observer !== n || a.instance !== e) && (wb[r++] = a);
			}
			wb.length = r, n.observe(e);
		}), n8(e, t));
	}
	function i8(e, t) {
		var n = t._eventListeners;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = n[r];
			e.removeEventListener(i.type, i.attachedListener, gb(i.optionsOrUseCapture));
		}
		e.nodeType !== 3 && ((n = t._observers) !== null && n.forEach(function(n) {
			typeof n.rootMargin == "string" ? function(e, t, n) {
				wb.push({
					fragmentInstance: e,
					observer: t,
					instance: n
				}), Tb || (Tb = !0, function(e) {
					T6(function() {
						T6(function(t) {
							return e(t);
						});
					});
				}(function() {
					Tb = !1;
					var e = wb;
					wb = [];
					for (var t = 0; t < e.length; t++) {
						var n = e[t];
						n.observer.unobserve(n.instance);
					}
				}));
			}(t, n, e) : n.unobserve(e);
		}), e.reactFragments != null && e.reactFragments.delete(t));
	}
	function a8(e) {
		var t = e.firstChild;
		for (t && t.nodeType === 10 && (t = t.nextSibling); t;) {
			var n = t;
			switch (t = t.nextSibling, n.nodeName) {
				case "HTML":
				case "HEAD":
				case "BODY":
					a8(n), dr(n);
					continue;
				case "SCRIPT":
				case "STYLE": continue;
				case "LINK": if (n.rel.toLowerCase() === "stylesheet") continue;
			}
			e.removeChild(n);
		}
	}
	function o8(e, t, n, r) {
		for (; e.nodeType === 1;) {
			var i = n;
			if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
				if (!r && (e.nodeName !== "INPUT" || e.type !== "hidden")) break;
			} else if (!r) {
				if (t === "input" && e.type === "hidden") {
					var a = i.name == null ? null : "" + i.name;
					if (i.type === "hidden" && e.getAttribute("name") === a) return e;
				} else return e;
			} else if (!e[lr]) switch (t) {
				case "meta":
					if (!e.hasAttribute("itemprop")) break;
					return e;
				case "link":
					if ((a = e.getAttribute("rel")) === "stylesheet" && e.hasAttribute("data-precedence") || a !== i.rel || e.getAttribute("href") !== (i.href == null || i.href === "" ? null : i.href) || e.getAttribute("crossorigin") !== (i.crossOrigin == null ? null : i.crossOrigin) || e.getAttribute("title") !== (i.title == null ? null : i.title)) break;
					return e;
				case "style":
					if (e.hasAttribute("data-precedence")) break;
					return e;
				case "script":
					if (((a = e.getAttribute("src")) !== (i.src == null ? null : i.src) || e.getAttribute("type") !== (i.type == null ? null : i.type) || e.getAttribute("crossorigin") !== (i.crossOrigin == null ? null : i.crossOrigin)) && a && e.hasAttribute("async") && !e.hasAttribute("itemprop")) break;
					return e;
				default: return e;
			}
			if ((e = f8(e.nextSibling)) === null) break;
		}
		return null;
	}
	function s8(e, t, n) {
		if (t === "") return null;
		for (; e.nodeType !== 3;) if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !n || (e = f8(e.nextSibling)) === null) return null;
		return e;
	}
	function c8(e, t) {
		for (; e.nodeType !== 8;) if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = f8(e.nextSibling)) === null) return null;
		return e;
	}
	function l8(e) {
		return e.data === "$?" || e.data === "$~";
	}
	function u8(e) {
		return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
	}
	function d8(e, t) {
		var n = e.ownerDocument;
		if (e.data === "$~") e._reactRetry = t;
		else if (e.data !== "$?" || n.readyState !== "loading") t();
		else {
			var r = function() {
				t(), n.removeEventListener("DOMContentLoaded", r);
			};
			n.addEventListener("DOMContentLoaded", r), e._reactRetry = r;
		}
	}
	function f8(e) {
		for (; e != null; e = e.nextSibling) {
			var t = e.nodeType;
			if (t === 1 || t === 3) break;
			if (t === 8) {
				if ((t = e.data) === "$" || t === "$!" || t === "$?" || t === "$~" || t === "&" || t === "F!" || t === "F") break;
				if (t === "/$" || t === "/&") return null;
			}
		}
		return e;
	}
	var p8 = null;
	function m8(e) {
		e = e.nextSibling;
		for (var t = 0; e;) {
			if (e.nodeType === 8) {
				var n = e.data;
				if (n === "/$" || n === "/&") {
					if (t === 0) return f8(e.nextSibling);
					t--;
				} else n !== "$" && n !== "$!" && n !== "$?" && n !== "$~" && n !== "&" || t++;
			}
			e = e.nextSibling;
		}
		return null;
	}
	function h8(e) {
		e = e.previousSibling;
		for (var t = 0; e;) {
			if (e.nodeType === 8) {
				var n = e.data;
				if (n === "$" || n === "$!" || n === "$?" || n === "$~" || n === "&") {
					if (t === 0) return e;
					t--;
				} else n !== "/$" && n !== "/&" || t++;
			}
			e = e.previousSibling;
		}
		return null;
	}
	function g8(e, t, n) {
		switch (t = g6(n), e) {
			case "html":
				if (!(e = t.documentElement)) throw Error(i(452));
				return e;
			case "head":
				if (!(e = t.head)) throw Error(i(453));
				return e;
			case "body":
				if (!(e = t.body)) throw Error(i(454));
				return e;
			default: throw Error(i(451));
		}
	}
	function _8(e, t, n) {
		for (var r in n) {
			var i = n[r];
			n.hasOwnProperty(r) && i != null && $(e, t, r, null, d6, i);
		}
		n.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === xi && (e.onclick = null), dr(e);
	}
	function v8(e) {
		for (var t = e.attributes; t.length;) e.removeAttributeNode(t[0]);
		dr(e);
	}
	var y8 = /* @__PURE__ */ new Map(), b8 = /* @__PURE__ */ new Set();
	function x8(e) {
		if (typeof e.getRootNode == "function") {
			var t = e.getRootNode();
			if (t.nodeType === 9 || t.nodeType === 11) return t;
		}
		return e.nodeType === 9 ? e : e.ownerDocument;
	}
	var S8 = D.d;
	D.d = {
		f: function() {
			var e = S8.f(), t = E2();
			return e || t;
		},
		r: function(e) {
			var t = pr(e);
			t !== null && t.tag === 5 && t.type === "form" ? xh(t) : S8.r(e);
		},
		D: function(e) {
			S8.D(e), w8("dns-prefetch", e, null);
		},
		C: function(e, t) {
			S8.C(e, t), w8("preconnect", e, t);
		},
		L: function(e, t, n) {
			S8.L(e, t, n);
			var r = C8;
			if (r && e && t) {
				var i = "link[rel=\"preload\"][as=\"" + oi(t) + "\"]";
				t === "image" && n && n.imageSrcSet ? (i += "[imagesrcset=\"" + oi(n.imageSrcSet) + "\"]", typeof n.imageSizes == "string" && (i += "[imagesizes=\"" + oi(n.imageSizes) + "\"]")) : i += "[href=\"" + oi(e) + "\"]";
				var a = i;
				switch (t) {
					case "style":
						a = E8(e);
						break;
					case "script": a = rx(e);
				}
				if (!(y8.has(a) || (e = C({
					rel: "preload",
					href: t === "image" && n && n.imageSrcSet ? void 0 : e,
					as: t
				}, n), y8.set(a, e), r.querySelector(i) !== null || t === "style" && r.querySelector(ex(a)) || t === "script" && r.querySelector(ix(a))))) {
					var o = r.createElement("link");
					u6(o, "link", e), t === "style" && (o[ur] = !0, o.onload = o.onerror = function() {
						gr(o);
					}), A(o), r.head.appendChild(o);
				}
			}
		},
		m: function(e, t) {
			S8.m(e, t);
			var n = C8;
			if (n && e) {
				var r = t && typeof t.as == "string" ? t.as : "script", i = "link[rel=\"modulepreload\"][as=\"" + oi(r) + "\"][href=\"" + oi(e) + "\"]", a = i;
				switch (r) {
					case "audioworklet":
					case "paintworklet":
					case "serviceworker":
					case "sharedworker":
					case "worker":
					case "script": a = rx(e);
				}
				if (!y8.has(a) && (e = C({
					rel: "modulepreload",
					href: e
				}, t), y8.set(a, e), n.querySelector(i) === null)) {
					switch (r) {
						case "audioworklet":
						case "paintworklet":
						case "serviceworker":
						case "sharedworker":
						case "worker":
						case "script": if (n.querySelector(ix(a))) return;
					}
					r = n.createElement("link"), u6(r, "link", e), A(r), n.head.appendChild(r);
				}
			}
		},
		X: function(e, t) {
			S8.X(e, t);
			var n = C8;
			if (n && e) {
				var r = hr(n).hoistableScripts, i = rx(e), a = r.get(i);
				a || ((a = n.querySelector(ix(i))) || (e = C({
					src: e,
					async: !0
				}, t), (t = y8.get(i)) && cx(e, t), a = n.createElement("script"), A(a), u6(a, "link", e), n.head.appendChild(a)), a = {
					type: "script",
					instance: a,
					count: 1,
					state: null
				}, r.set(i, a));
			}
		},
		S: function(e, t, n) {
			S8.S(e, t, n);
			var r = C8;
			if (r && e) {
				var i = hr(r).hoistableStyles, a = E8(e);
				t ||= "default";
				var o = i.get(a);
				if (!o) {
					var s = {
						loading: 0,
						preload: null
					};
					if (o = r.querySelector(ex(a))) s.loading = 5;
					else {
						e = C({
							rel: "stylesheet",
							href: e,
							"data-precedence": t
						}, n), (n = y8.get(a)) && sx(e, n);
						var c = o = r.createElement("link");
						A(c), u6(c, "link", e), c._p = new Promise(function(e, t) {
							c.onload = e, c.onerror = t;
						}), c.addEventListener("load", function() {
							s.loading |= 1;
						}), c.addEventListener("error", function() {
							s.loading |= 2;
						}), s.loading |= 4, ox(o, t, r);
					}
					o = {
						type: "stylesheet",
						instance: o,
						count: 1,
						state: s
					}, i.set(a, o);
				}
			}
		},
		M: function(e, t) {
			S8.M(e, t);
			var n = C8;
			if (n && e) {
				var r = hr(n).hoistableScripts, i = rx(e), a = r.get(i);
				a || ((a = n.querySelector(ix(i))) || (e = C({
					src: e,
					async: !0,
					type: "module"
				}, t), (t = y8.get(i)) && cx(e, t), a = n.createElement("script"), A(a), u6(a, "link", e), n.head.appendChild(a)), a = {
					type: "script",
					instance: a,
					count: 1,
					state: null
				}, r.set(i, a));
			}
		}
	};
	var C8 = typeof document > "u" ? null : document;
	function w8(e, t, n) {
		var r = C8;
		if (r && typeof t == "string" && t) {
			var i = oi(t);
			i = "link[rel=\"" + e + "\"][href=\"" + i + "\"]", typeof n == "string" && (i += "[crossorigin=\"" + n + "\"]"), b8.has(i) || (b8.add(i), e = {
				rel: e,
				crossOrigin: n,
				href: t
			}, r.querySelector(i) === null && (t = r.createElement("link"), u6(t, "link", e), A(t), r.head.appendChild(t)));
		}
	}
	function T8(e, t, n, r) {
		var a = (a = it.current) ? x8(a) : null;
		if (!a) throw Error(i(446));
		switch (e) {
			case "meta":
			case "title": return null;
			case "style": return typeof n.precedence == "string" && typeof n.href == "string" ? (n = E8(n.href), t = hr(a).hoistableStyles, (r = t.get(n)) || (r = {
				type: "style",
				instance: null,
				count: 0,
				state: null
			}, t.set(n, r)), r) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			case "link":
				if (n.rel === "stylesheet" && typeof n.href == "string" && typeof n.precedence == "string") {
					e = E8(n.href);
					var o = hr(a).hoistableStyles, s = o.get(e);
					if (s || (a = a.ownerDocument || a, s = {
						type: "stylesheet",
						instance: null,
						count: 0,
						state: {
							loading: 0,
							preload: null
						}
					}, o.set(e, s), (o = a.querySelector(ex(e))) ? o._p || (s.instance = o, s.state.loading = 5) : ((o = y8.get(e)) || (o = {
						rel: "preload",
						as: "style",
						href: n.href,
						crossOrigin: n.crossOrigin,
						integrity: n.integrity,
						media: n.media,
						hrefLang: n.hrefLang,
						referrerPolicy: n.referrerPolicy
					}, y8.set(e, o)), nx(a, e, o, s.state))), t && r === null) throw Error(i(528, ""));
					return s;
				}
				if (t && r !== null) throw Error(i(529, ""));
				return null;
			case "script": return t = n.async, typeof (n = n.src) == "string" && t && typeof t != "function" && typeof t != "symbol" ? (n = rx(n), t = hr(a).hoistableScripts, (r = t.get(n)) || (r = {
				type: "script",
				instance: null,
				count: 0,
				state: null
			}, t.set(n, r)), r) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			default: throw Error(i(444, e));
		}
	}
	function E8(e) {
		return "href=\"" + oi(e) + "\"";
	}
	function ex(e) {
		return "link[rel=\"stylesheet\"][" + e + "]";
	}
	function tx(e) {
		return C({}, e, {
			"data-precedence": e.precedence,
			precedence: null
		});
	}
	function nx(e, t, n, r) {
		if (t = e.querySelector("link[rel=\"preload\"][as=\"style\"][" + t + "]")) {
			if (!0 !== t[ur]) {
				r.loading = 1;
				return;
			}
		} else t = e.createElement("link"), t[ur] = !0, t.onload = t.onerror = gr.bind(null, t), u6(t, "link", n), A(t), e.head.appendChild(t);
		r.preload = t, t.addEventListener("load", function() {
			return r.loading |= 1;
		}), t.addEventListener("error", function() {
			return r.loading |= 2;
		});
	}
	function rx(e) {
		return "[src=\"" + oi(e) + "\"]";
	}
	function ix(e) {
		return "script[async]" + e;
	}
	function ax(e, t, n) {
		if (t.count++, t.instance === null) switch (t.type) {
			case "style":
				var r = e.querySelector("style[data-href~=\"" + oi(n.href) + "\"]");
				if (r) return t.instance = r, A(r), r;
				var a = C({}, n, {
					"data-href": n.href,
					"data-precedence": n.precedence,
					href: null,
					precedence: null
				});
				return r = (e.ownerDocument || e).createElement("style"), A(r), u6(r, "style", a), ox(r, n.precedence, e), t.instance = r;
			case "stylesheet":
				a = E8(n.href);
				var o = e.querySelector(ex(a));
				if (o) return t.state.loading |= 4, t.instance = o, A(o), o;
				r = tx(n), (a = y8.get(a)) && sx(r, a), o = (e.ownerDocument || e).createElement("link"), A(o);
				var s = o;
				return s._p = new Promise(function(e, t) {
					s.onload = e, s.onerror = t;
				}), u6(o, "link", r), t.state.loading |= 4, ox(o, n.precedence, e), t.instance = o;
			case "script": return o = rx(n.src), (a = e.querySelector(ix(o))) ? (t.instance = a, A(a), a) : (r = n, (a = y8.get(o)) && (r = C({}, n), cx(r, a)), e = e.ownerDocument || e, a = e.createElement("script"), A(a), u6(a, "link", r), e.head.appendChild(a), t.instance = a);
			case "void": return null;
			default: throw Error(i(443, t.type));
		}
		else t.type === "stylesheet" && !(t.state.loading & 4) && (r = t.instance, t.state.loading |= 4, ox(r, n.precedence, e));
		return t.instance;
	}
	function ox(e, t, n) {
		for (var r = n.querySelectorAll("link[rel=\"stylesheet\"][data-precedence],style[data-precedence]"), i = r.length ? r[r.length - 1] : null, a = i, o = 0; o < r.length; o++) {
			var s = r[o];
			if (s.dataset.precedence === t) a = s;
			else if (a !== i) break;
		}
		a ? a.parentNode.insertBefore(e, a.nextSibling) : (t = n.nodeType === 9 ? n.head : n).insertBefore(e, t.firstChild);
	}
	function sx(e, t) {
		e.crossOrigin ??= t.crossOrigin, e.referrerPolicy ??= t.referrerPolicy, e.title ??= t.title;
	}
	function cx(e, t) {
		e.crossOrigin ??= t.crossOrigin, e.referrerPolicy ??= t.referrerPolicy, e.integrity ??= t.integrity;
	}
	var lx = null;
	function ux(e, t, n) {
		if (lx === null) {
			var r = /* @__PURE__ */ new Map(), i = lx = /* @__PURE__ */ new Map();
			i.set(n, r);
		} else i = lx, (r = i.get(n)) || (r = /* @__PURE__ */ new Map(), i.set(n, r));
		if (r.has(e)) return r;
		for (r.set(e, null), n = n.getElementsByTagName(e), i = 0; i < n.length; i++) {
			var a = n[i];
			if (!(a[lr] || a[nr] || e === "link" && a.getAttribute("rel") === "stylesheet") && a.namespaceURI !== "http://www.w3.org/2000/svg") {
				var o = a.getAttribute(t) || "";
				o = e + o;
				var s = r.get(o);
				s ? s.push(a) : r.set(o, [a]);
			}
		}
		return r;
	}
	function dx(e, t, n) {
		(e = e.ownerDocument || e).head.insertBefore(n, t === "title" ? e.querySelector("head > title") : null);
	}
	function fx(e, t) {
		return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
	}
	function px(e) {
		return !(e.type === "stylesheet" && !(e.state.loading & 3));
	}
	function mx(e) {
		return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * .25;
	}
	function hx(e, t) {
		typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += mx(t), e.suspenseyImages.push(t)), e = bx.bind(e), t.decode().then(e, e));
	}
	function gx(e, t, n, r) {
		if (n.type === "stylesheet" && (typeof r.media != "string" || !1 !== matchMedia(r.media).matches) && !(n.state.loading & 4)) {
			if (n.instance === null) {
				var i = E8(r.href), a = t.querySelector(ex(i));
				if (a) {
					typeof (t = a._p) == "object" && t && typeof t.then == "function" && (e.count++, e = yx.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = a, A(a);
					return;
				}
				a = t.ownerDocument || t, r = tx(r), (i = y8.get(i)) && sx(r, i), a = a.createElement("link"), A(a);
				var o = a;
				o._p = new Promise(function(e, t) {
					o.onload = e, o.onerror = t;
				}), u6(a, "link", r), n.instance = a;
			}
			e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(n, t), (t = n.state.preload) && !(n.state.loading & 3) && (e.count++, n = yx.bind(e), t.addEventListener("load", n), t.addEventListener("error", n));
		}
	}
	var _x = 0;
	function vx(e) {
		if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
			if (e.stylesheets) Sx(e, e.stylesheets);
			else if (e.unsuspend) {
				var t = e.unsuspend;
				e.unsuspend = null, t();
			}
		}
	}
	function yx() {
		this.count--, vx(this);
	}
	function bx() {
		this.imgCount--, vx(this);
	}
	var xx = null;
	function Sx(e, t) {
		e.stylesheets = null, e.unsuspend !== null && (e.count++, xx = /* @__PURE__ */ new Map(), t.forEach(Cx, e), xx = null, yx.call(e));
	}
	function Cx(e, t) {
		if (!(t.state.loading & 4)) {
			var n = xx.get(e);
			if (n) var r = n.get(null);
			else {
				n = /* @__PURE__ */ new Map(), xx.set(e, n);
				for (var i = e.querySelectorAll("link[data-precedence],style[data-precedence]"), a = 0; a < i.length; a++) {
					var o = i[a];
					(o.nodeName === "LINK" || o.getAttribute("media") !== "not all") && (n.set(o.dataset.precedence, o), r = o);
				}
				r && n.set(null, r);
			}
			i = t.instance, o = i.getAttribute("data-precedence"), (a = n.get(o) || r) === r && n.set(null, i), n.set(o, i), this.count++, r = yx.bind(this), i.addEventListener("load", r), i.addEventListener("error", r), a ? a.parentNode.insertBefore(i, a.nextSibling) : (e = e.nodeType === 9 ? e.head : e).insertBefore(i, e.firstChild), t.state.loading |= 4;
		}
	}
	var wx = {
		$$typeof: ce,
		Provider: null,
		Consumer: null,
		_currentValue: we,
		_currentValue2: we,
		_threadCount: 0
	};
	function Tx(e, t, n, r, i, a, o, s, c) {
		this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = yn(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = yn(0), this.hiddenUpdates = yn(null), this.identifierPrefix = r, this.onUncaughtError = i, this.onCaughtError = a, this.onRecoverableError = o, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = c, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
	}
	function Ex(e, t, n, r, i, a, o, s, c, l, u, d) {
		return e = new Tx(e, t, n, o, c, l, u, d, s), t = 1, !0 === a && (t |= 24), a = al(3, null, null, t), e.current = a, a.stateNode = e, t = rd(), t.refCount++, e.pooledCache = t, t.refCount++, a.memoizedState = {
			element: r,
			isDehydrated: n,
			cache: t
		}, df(a), e;
	}
	function e5(e) {
		return e ? e = rl : rl;
	}
	function t5(e, t, n, r, i, a) {
		i = e5(i), r.context === null ? r.context = i : r.pendingContext = i, r = pf(t), r.payload = { element: n }, (a = a === void 0 ? null : a) !== null && (r.callback = a), (n = mf(e, r, t)) !== null && (x2(n, e, t), hf(n, e, t));
	}
	function n5(e, t) {
		if ((e = e.memoizedState) !== null && e.dehydrated !== null) {
			var n = e.retryLane;
			e.retryLane = n !== 0 && n < t ? n : t;
		}
	}
	function r5(e, t) {
		n5(e, t), (e = e.alternate) && n5(e, t);
	}
	function i5(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = el(e, 67108864);
			t !== null && x2(t, e, 67108864), r5(e, 67108864);
		}
	}
	function a5(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = v2();
			t = wn(t);
			var n = el(e, t);
			n !== null && x2(n, e, t), r5(e, t);
		}
	}
	var o5 = !0;
	function s5(e, t, n, r) {
		var i = E.T;
		E.T = null;
		var a = D.p;
		try {
			D.p = 2, l5(e, t, n, r);
		} finally {
			D.p = a, E.T = i;
		}
	}
	function c5(e, t, n, r) {
		var i = E.T;
		E.T = null;
		var a = D.p;
		try {
			D.p = 8, l5(e, t, n, r);
		} finally {
			D.p = a, E.T = i;
		}
	}
	function l5(e, t, n, r) {
		if (o5) {
			var i = u5(r);
			if (i === null) e6(e, t, r, d5, n), S5(e, r);
			else if (function(e, t, n, r, i) {
				switch (t) {
					case "focusin": return h5 = C5(h5, e, t, n, r, i), !0;
					case "dragenter": return g5 = C5(g5, e, t, n, r, i), !0;
					case "mouseover": return _5 = C5(_5, e, t, n, r, i), !0;
					case "pointerover":
						var a = i.pointerId;
						return v5.set(a, C5(v5.get(a) || null, e, t, n, r, i)), !0;
					case "gotpointercapture": return a = i.pointerId, y5.set(a, C5(y5.get(a) || null, e, t, n, r, i)), !0;
				}
				return !1;
			}(i, e, t, n, r)) r.stopPropagation();
			else if (S5(e, r), t & 4 && -1 < x5.indexOf(e)) {
				for (; i !== null;) {
					var a = pr(i);
					if (a !== null) switch (a.tag) {
						case 3:
							if ((a = a.stateNode).current.memoizedState.isDehydrated) {
								var o = pn(a.pendingLanes);
								if (o !== 0) {
									var s = a;
									for (s.pendingLanes |= 2, s.entangledLanes |= 2; o;) {
										var c = 1 << 31 - cn(o);
										s.entanglements[1] |= c, o &= ~c;
									}
									l3(a), !(G & 6) && (i2 = St() + 500, u3(0, !1));
								}
							}
							break;
						case 31:
						case 13: (s = el(a, 2)) !== null && x2(s, a, 2), E2(), r5(a, 2);
					}
					if ((a = u5(r)) === null && e6(e, t, r, d5, n), a === i) break;
					i = a;
				}
				i !== null && r.stopPropagation();
			} else e6(e, t, r, null, n);
		}
	}
	function u5(e) {
		return e = Ci(e), f5(e);
	}
	var d5 = null;
	function f5(e) {
		if (d5 = null, (e = fr(e)) !== null) {
			var t = o(e);
			if (t === null) e = null;
			else {
				var n = t.tag;
				if (n === 13) {
					if ((e = s(t)) !== null) return e;
					e = null;
				} else if (n === 31) {
					if ((e = c(t)) !== null) return e;
					e = null;
				} else if (n === 3) {
					if (t.stateNode.current.memoizedState.isDehydrated) return t.tag === 3 ? t.stateNode.containerInfo : null;
					e = null;
				} else t !== e && (e = null);
			}
		}
		return d5 = e, null;
	}
	function p5(e) {
		switch (e) {
			case "beforetoggle":
			case "cancel":
			case "click":
			case "close":
			case "contextmenu":
			case "copy":
			case "cut":
			case "auxclick":
			case "dblclick":
			case "dragend":
			case "dragstart":
			case "drop":
			case "focusin":
			case "focusout":
			case "input":
			case "invalid":
			case "keydown":
			case "keypress":
			case "keyup":
			case "mousedown":
			case "mouseup":
			case "paste":
			case "pause":
			case "play":
			case "pointercancel":
			case "pointerdown":
			case "pointerup":
			case "ratechange":
			case "reset":
			case "seeked":
			case "submit":
			case "toggle":
			case "touchcancel":
			case "touchend":
			case "touchstart":
			case "volumechange":
			case "change":
			case "selectionchange":
			case "textInput":
			case "compositionstart":
			case "compositionend":
			case "compositionupdate":
			case "beforeblur":
			case "afterblur":
			case "beforeinput":
			case "blur":
			case "fullscreenchange":
			case "fullscreenerror":
			case "focus":
			case "hashchange":
			case "popstate":
			case "select":
			case "selectstart": return 2;
			case "drag":
			case "dragenter":
			case "dragexit":
			case "dragleave":
			case "dragover":
			case "mousemove":
			case "mouseout":
			case "mouseover":
			case "pointermove":
			case "pointerout":
			case "pointerover":
			case "resize":
			case "scroll":
			case "touchmove":
			case "wheel":
			case "mouseenter":
			case "mouseleave":
			case "pointerenter":
			case "pointerleave": return 8;
			case "message": switch (Ct()) {
				case wt: return 2;
				case Tt: return 8;
				case Et:
				case en: return 32;
				case tn: return 268435456;
				default: return 32;
			}
			default: return 32;
		}
	}
	var m5 = !1, h5 = null, g5 = null, _5 = null, v5 = /* @__PURE__ */ new Map(), y5 = /* @__PURE__ */ new Map(), b5 = [], x5 = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");
	function S5(e, t) {
		switch (e) {
			case "focusin":
			case "focusout":
				h5 = null;
				break;
			case "dragenter":
			case "dragleave":
				g5 = null;
				break;
			case "mouseover":
			case "mouseout":
				_5 = null;
				break;
			case "pointerover":
			case "pointerout":
				v5.delete(t.pointerId);
				break;
			case "gotpointercapture":
			case "lostpointercapture": y5.delete(t.pointerId);
		}
	}
	function C5(e, t, n, r, i, a) {
		return e === null || e.nativeEvent !== a ? (e = {
			blockedOn: t,
			domEventName: n,
			eventSystemFlags: r,
			nativeEvent: a,
			targetContainers: [i]
		}, t !== null && (t = pr(t)) !== null && i5(t)) : (e.eventSystemFlags |= r, t = e.targetContainers, i !== null && t.indexOf(i) === -1 && t.push(i)), e;
	}
	function w5(e) {
		var t = fr(e.target);
		if (t !== null) {
			var n = o(t);
			if (n !== null) {
				if ((t = n.tag) === 13) {
					if ((t = s(n)) !== null) {
						e.blockedOn = t, er(e.priority, function() {
							a5(n);
						});
						return;
					}
				} else if (t === 31) {
					if ((t = c(n)) !== null) {
						e.blockedOn = t, er(e.priority, function() {
							a5(n);
						});
						return;
					}
				} else if (t === 3 && n.stateNode.current.memoizedState.isDehydrated) {
					e.blockedOn = n.tag === 3 ? n.stateNode.containerInfo : null;
					return;
				}
			}
		}
		e.blockedOn = null;
	}
	function T5(e) {
		if (e.blockedOn !== null) return !1;
		for (var t = e.targetContainers; 0 < t.length;) {
			var n = u5(e.nativeEvent);
			if (n === null) {
				n = e.nativeEvent;
				var r = new n.constructor(n.type, n);
				Si = r, n.target.dispatchEvent(r), Si = null;
			} else return (t = pr(n)) !== null && i5(t), e.blockedOn = n, !1;
			t.shift();
		}
		return !0;
	}
	function E5(e, t, n) {
		T5(e) && n.delete(t);
	}
	function e7() {
		m5 = !1, h5 !== null && T5(h5) && (h5 = null), g5 !== null && T5(g5) && (g5 = null), _5 !== null && T5(_5) && (_5 = null), v5.forEach(E5), y5.forEach(E5);
	}
	function t7(e, n) {
		e.blockedOn === n && (e.blockedOn = null, m5 || (m5 = !0, t.unstable_scheduleCallback(t.unstable_NormalPriority, e7)));
	}
	var n7 = null;
	function r7(e) {
		n7 !== e && (n7 = e, t.unstable_scheduleCallback(t.unstable_NormalPriority, function() {
			n7 === e && (n7 = null);
			for (var t = 0; t < e.length; t += 3) {
				var n = e[t], r = e[t + 1], i = e[t + 2];
				if (typeof r != "function") {
					if (f5(r || n) === null) continue;
					break;
				}
				var a = pr(n);
				a !== null && (e.splice(t, 3), t -= 3, yh(a, {
					pending: !0,
					data: i,
					method: n.method,
					action: r
				}, r, i));
			}
		}));
	}
	function i7(e) {
		function t(t) {
			return t7(t, e);
		}
		h5 !== null && t7(h5, e), g5 !== null && t7(g5, e), _5 !== null && t7(_5, e), v5.forEach(t), y5.forEach(t);
		for (var n = 0; n < b5.length; n++) {
			var r = b5[n];
			r.blockedOn === e && (r.blockedOn = null);
		}
		for (; 0 < b5.length && (n = b5[0]).blockedOn === null;) w5(n), n.blockedOn === null && b5.shift();
		if ((n = (e.ownerDocument || e).$$reactFormReplay) != null) for (r = 0; r < n.length; r += 3) {
			var i = n[r], a = n[r + 1], o = i[rr] || null;
			if (typeof a == "function") o || r7(n);
			else if (o) {
				var s = null;
				if (a && a.hasAttribute("formAction")) {
					if (i = a, o = a[rr] || null) s = o.formAction;
					else if (f5(i) !== null) continue;
				} else s = o.action;
				typeof s == "function" ? n[r + 1] = s : (n.splice(r, 3), r -= 3), r7(n);
			}
		}
	}
	function a7() {
		function e(e) {
			e.canIntercept && e.info === "react-transition" && e.intercept({
				handler: function() {
					return new Promise(function(e) {
						return i = e;
					});
				},
				focusReset: "manual",
				scroll: "manual"
			});
		}
		function t() {
			i !== null && (i(), i = null), r || setTimeout(n, 20);
		}
		function n() {
			if (!r && !navigation.transition) {
				var e = navigation.currentEntry;
				e && e.url != null && navigation.navigate(e.url, {
					state: e.getState(),
					info: "react-transition",
					history: "replace"
				});
			}
		}
		if (typeof navigation == "object") {
			var r = !1, i = null;
			return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(n, 100), function() {
				r = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), i !== null && (i(), i = null);
			};
		}
	}
	function o7(e) {
		this._internalRoot = e;
	}
	function s7(e) {
		this._internalRoot = e;
	}
	s7.prototype.render = o7.prototype.render = function(e) {
		var t = this._internalRoot;
		if (t === null) throw Error(i(409));
		t5(t.current, v2(), e, t, null, null);
	}, s7.prototype.unmount = o7.prototype.unmount = function() {
		var e = this._internalRoot;
		if (e !== null) {
			this._internalRoot = null;
			var t = e.containerInfo;
			t5(e.current, 2, null, e, null, null), E2(), t[ir] = null;
		}
	}, s7.prototype.unstable_scheduleHydration = function(e) {
		if (e) {
			var t = En();
			e = {
				blockedOn: null,
				target: e,
				priority: t
			};
			for (var n = 0; n < b5.length && t !== 0 && t < b5[n].priority; n++);
			b5.splice(n, 0, e), n === 0 && w5(e);
		}
	};
	var c7 = n.version;
	if (c7 !== "19.3.1") throw Error(i(527, c7, "19.3.1"));
	D.findDOMNode = function(e) {
		var t = e._reactInternals;
		if (t === void 0) throw typeof e.render == "function" ? Error(i(188)) : (e = Object.keys(e).join(","), Error(i(268, e)));
		return e = function(e) {
			var t = e.alternate;
			if (!t) {
				if ((t = o(e)) === null) throw Error(i(188));
				return t === e ? e : null;
			}
			for (var n = e, r = t;;) {
				var a = n.return;
				if (a === null) break;
				var s = a.alternate;
				if (s === null) {
					if ((r = a.return) !== null) {
						n = r;
						continue;
					}
					break;
				}
				if (a.child === s.child) {
					for (s = a.child; s;) {
						if (s === n) return l(a), e;
						if (s === r) return l(a), t;
						s = s.sibling;
					}
					throw Error(i(188));
				}
				if (n.return !== r.return) n = a, r = s;
				else {
					for (var c = !1, u = a.child; u;) {
						if (u === n) {
							c = !0, n = a, r = s;
							break;
						}
						if (u === r) {
							c = !0, r = a, n = s;
							break;
						}
						u = u.sibling;
					}
					if (!c) {
						for (u = s.child; u;) {
							if (u === n) {
								c = !0, n = s, r = a;
								break;
							}
							if (u === r) {
								c = !0, r = s, n = a;
								break;
							}
							u = u.sibling;
						}
						if (!c) throw Error(i(189));
					}
				}
				if (n.alternate !== r) throw Error(i(190));
			}
			if (n.tag !== 3) throw Error(i(188));
			return n.stateNode.current === n ? e : t;
		}(t), e = e === null ? null : d(e), e = e === null ? null : e.stateNode;
	};
	var l7 = {
		bundleType: 0,
		version: "19.3.1",
		rendererPackageName: "react-dom",
		currentDispatcherRef: E,
		reconcilerVersion: "19.3.1"
	};
	if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
		var u7 = __REACT_DEVTOOLS_GLOBAL_HOOK__;
		if (!u7.isDisabled && u7.supportsFiber) try {
			an = u7.inject(l7), on = u7;
		} catch {}
	}
	e.createRoot = function(e, t) {
		if (!a(e)) throw Error(i(299));
		var n = !1, r = "", o = hg, s = gg, c = _g;
		return t != null && (!0 === t.unstable_strictMode && (n = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onUncaughtError !== void 0 && (o = t.onUncaughtError), t.onCaughtError !== void 0 && (s = t.onCaughtError), t.onRecoverableError !== void 0 && (c = t.onRecoverableError)), t = Ex(e, 1, !1, null, null, n, r, null, o, s, c, a7), e[ir] = t.current, T3(e), new o7(t);
	}, e.hydrateRoot = function(e, t, n) {
		if (!a(e)) throw Error(i(299));
		var r = !1, o = "", s = hg, c = gg, l = _g, u = null;
		return n != null && (!0 === n.unstable_strictMode && (r = !0), n.identifierPrefix !== void 0 && (o = n.identifierPrefix), n.onUncaughtError !== void 0 && (s = n.onUncaughtError), n.onCaughtError !== void 0 && (c = n.onCaughtError), n.onRecoverableError !== void 0 && (l = n.onRecoverableError), n.formState !== void 0 && (u = n.formState)), t = Ex(e, 1, !0, t, n ?? null, r, o, u, s, c, l, a7), t.context = e5(null), n = t.current, r = v2(), r = wn(r), o = pf(r), o.callback = null, mf(n, o, r), n = r, t.current.lanes = n, bn(t, n), l3(t), e[ir] = t.current, T3(e), new s7(t);
	};
})), 
// node_modules/react-dom/client.js
n = /* @__PURE__ */ e(((e, t) => {
	function n() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE == "function") try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
		} catch (e) {
			console.error(e);
		}
	}
	n(), t.exports = h();
})), 
// node_modules/@radix-ui/primitive/dist/index.mjs
_ = /* @__PURE__ */ t(f(), 1), v = /* @__PURE__ */ t(f()), y = n(), b = Object.defineProperty, ee = (e, t) => b(e, "name", {
	value: t,
	configurable: !0
}), te = !!(typeof window < "u" && window.document && window.document.createElement);
function x(e, t, { checkForDefaultPrevented: n = !0 } = {}) {
	return /* @__PURE__ */ ee(function(r) {
		if (e?.(r), n === !1 || !r || !r.defaultPrevented) return t?.(r);
	}, "handleEvent");
}
function S(e) {
	if (!te) throw Error("Cannot access document outside of the DOM");
	return e?.ownerDocument ?? document;
}
function ne(e, t = !1) {
	let { activeElement: n } = S(e);
	if (!n?.nodeName) return null;
	if (C(n) && n.contentDocument) return ne(n.contentDocument.body, t);
	if (t) {
		let e = n.getAttribute("aria-activedescendant");
		if (e) {
			let t = S(n).getElementById(e);
			if (t) return t;
		}
	}
	return n;
}
function C(e) {
	return e.tagName === "IFRAME";
}
ee(x, "composeEventHandlers"), ee(function(e) {
	if (!te) throw Error("Cannot access window outside of the DOM");
	return e?.ownerDocument?.defaultView ?? window;
}, "getOwnerWindow"), ee(S, "getOwnerDocument"), ee(ne, "getActiveElement"), ee(C, "isFrame");
// node_modules/@radix-ui/react-compose-refs/dist/index.mjs
var re = Object.defineProperty, r = (e, t) => re(e, "name", {
	value: t,
	configurable: !0
});
function ae(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
function oe(...e) {
	return (t) => {
		let n = !1, r = e.map((e) => {
			let r = ae(e, t);
			return !n && typeof r == "function" && (n = !0), r;
		});
		if (n) return () => {
			for (let t = 0; t < r.length; t++) {
				let n = r[t];
				typeof n == "function" ? n() : ae(e[t], null);
			}
		};
	};
}
function w(...e) {
	return _.useCallback(oe(...e), e);
}
r(ae, "setRef"), r(oe, "composeRefs"), r(w, "useComposedRefs");
// node_modules/react/cjs/react-jsx-runtime.production.js
var se = /* @__PURE__ */ e(((e) => {
	var t = Symbol.for("react.transitional.element");
	function n(e, n, r) {
		var i = null;
		if (r !== void 0 && (i = "" + r), n.key !== void 0 && (i = "" + n.key), "key" in n) for (var a in r = {}, n) a !== "key" && (r[a] = n[a]);
		else r = n;
		return n = r.ref, {
			$$typeof: t,
			type: e,
			key: i,
			ref: n === void 0 ? null : n,
			props: r
		};
	}
	e.Fragment = Symbol.for("react.fragment"), e.jsx = n, e.jsxs = n;
})), 
// node_modules/@radix-ui/react-context/dist/index.mjs
T = (/* @__PURE__ */ e(((e, t) => {
	t.exports = se();
})))(), ce = Object.defineProperty, le = (e, t) => ce(e, "name", {
	value: t,
	configurable: !0
});
// @__NO_SIDE_EFFECTS__
function ue(e, t = []) {
	let n = [];
	function r(t, r) {
		let i = _.createContext(r);
		i.displayName = t + "Context";
		let a = n.length;
		n = [...n, r];
		let o = /* @__PURE__ */ le((t) => {
			let { scope: n, children: r, ...o } = t, s = n?.[e]?.[a] || i, c = _.useMemo(() => o, Object.values(o));
			return /* @__PURE__ */ T.jsx(s.Provider, {
				value: c,
				children: r
			});
		}, "Provider");
		function s(n, o, s = {}) {
			let { optional: c = !1 } = s, l = o?.[e]?.[a] || i, u = _.useContext(l);
			if (u) return u;
			if (r !== void 0) return r;
			if (!c) throw Error(`\`${n}\` must be used within \`${t}\``);
		}
		return o.displayName = t + "Provider", le(s, "useContext"), [o, s];
	}
	le(r, "createContext");
	let i = /* @__PURE__ */ le(() => {
		let t = n.map((e) => _.createContext(e));
		return /* @__PURE__ */ le(function(n) {
			let r = n?.[e] || t;
			return _.useMemo(() => ({ [`__scope${e}`]: {
				...n,
				[e]: r
			} }), [n, r]);
		}, "useScope");
	}, "createScope");
	return i.scopeName = e, [r, de(i, ...t)];
}
function de(...e) {
	let t = e[0];
	if (e.length === 1) return t;
	let n = /* @__PURE__ */ le(() => {
		let n = e.map((e) => ({
			useScope: e(),
			scopeName: e.scopeName
		}));
		return /* @__PURE__ */ le(function(e) {
			let r = n.reduce((t, { useScope: n, scopeName: r }) => {
				let i = n(e)[`__scope${r}`];
				return {
					...t,
					...i
				};
			}, {});
			return _.useMemo(() => ({ [`__scope${t.scopeName}`]: r }), [r]);
		}, "useComposedScopes");
	}, "createScope");
	return n.scopeName = t.scopeName, n;
}
le(// @__NO_SIDE_EFFECTS__
function(e, t) {
	let n = _.createContext(t);
	n.displayName = e + "Context";
	let r = /* @__PURE__ */ le((e) => {
		let { children: t, ...r } = e, i = _.useMemo(() => r, Object.values(r));
		return /* @__PURE__ */ T.jsx(n.Provider, {
			value: i,
			children: t
		});
	}, "Provider");
	function i(r, i = {}) {
		let { optional: a = !1 } = i, o = _.useContext(n);
		if (o) return o;
		if (t !== void 0) return t;
		if (!a) throw Error(`\`${r}\` must be used within \`${e}\``);
	}
	return r.displayName = e + "Provider", le(i, "useContext"), [r, i];
}, "createContext"), le(ue, "createContextScope"), le(de, "composeContextScopes");
// node_modules/@radix-ui/react-use-layout-effect/dist/index.mjs
var fe = globalThis?.document ? _.useLayoutEffect : () => {}, 
// node_modules/@radix-ui/react-id/dist/index.mjs
pe = Object.defineProperty, me = _.useId || (() => void 0), he = 0;
function ge(e) {
	let [t, n] = _.useState(me());
	return fe(() => {
		e || n((e) => e ?? String(he++));
	}, [e]), e || (t ? `radix-${t}` : "");
}
((e, t) => pe(e, "name", {
	value: t,
	configurable: !0
}))(ge, "useId");
// node_modules/@radix-ui/react-use-effect-event/dist/index.mjs
var _e = Object.defineProperty, ve = _.useEffectEvent, ye = _.useInsertionEffect;
function be(e) {
	if (typeof ve == "function") return ve(e);
	let t = _.useRef(() => {
		throw Error("Cannot call an event handler while rendering.");
	});
	return typeof ye == "function" ? ye(() => {
		t.current = e;
	}) : fe(() => {
		t.current = e;
	}), _.useMemo(() => ((...e) => t.current?.(...e)), []);
}
((e, t) => _e(e, "name", {
	value: t,
	configurable: !0
}))(be, "useEffectEvent");
// node_modules/@radix-ui/react-use-controllable-state/dist/index.mjs
var xe = Object.defineProperty, Se = (e, t) => xe(e, "name", {
	value: t,
	configurable: !0
}), Ce = _.useInsertionEffect || fe;
function E({ prop: e, defaultProp: t, onChange: n = /* @__PURE__ */ Se(() => {}, "onChange"), caller: r }) {
	let [i, a, o] = D({
		defaultProp: t,
		onChange: n
	}), s = e !== void 0;
	return [s ? e : i, _.useCallback((t) => {
		if (s) {
			let n = we(t) ? t(e) : t;
			n !== e && o.current?.(n);
		} else a(t);
	}, [
		s,
		e,
		a,
		o
	])];
}
function D({ defaultProp: e, onChange: t }) {
	let [n, r] = _.useState(e), i = _.useRef(n), a = _.useRef(t);
	return Ce(() => {
		a.current = t;
	}, [t]), _.useEffect(() => {
		i.current !== n && (a.current?.(n), i.current = n);
	}, [n, i]), [
		n,
		r,
		a
	];
}
function we(e) {
	return typeof e == "function";
}
Se(E, "useControllableState"), Se(D, "useUncontrolledState"), Se(we, "isFunction");
var Te = Symbol("RADIX:SYNC_STATE");
Se(function(e, t, n, r) {
	let { prop: i, defaultProp: a, onChange: o, caller: s } = t, c = i !== void 0, l = be(o), u = [{
		...n,
		state: a
	}];
	r && u.push(r);
	let [d, f] = _.useReducer((t, n) => {
		if (n.type === Te) return {
			...t,
			state: n.state
		};
		let r = e(t, n);
		return c && !Object.is(r.state, t.state) && l(r.state), r;
	}, ...u), p = d.state, m = _.useRef(p);
	_.useEffect(() => {
		m.current !== p && (m.current = p, c || l(p));
	}, [
		p,
		m,
		c
	]);
	let h = _.useMemo(() => i === void 0 ? d : {
		...d,
		state: i
	}, [d, i]);
	return _.useEffect(() => {
		c && !Object.is(i, d.state) && f({
			type: Te,
			state: i
		});
	}, [
		i,
		d.state,
		c
	]), [h, f];
}, "useControllableStateReducer");
// node_modules/@radix-ui/react-slot/dist/index.mjs
var Ee = /* @__PURE__ */ t(m(), 1), et = /* @__PURE__ */ t(m()), tt = Object.defineProperty, O = (e, t) => tt(e, "name", {
	value: t,
	configurable: !0
});
// @__NO_SIDE_EFFECTS__
function nt(e) {
	let t = _.forwardRef((t, n) => {
		let { children: r, ...i } = t, a = null, o = !1, s = [];
		r = dt(r), _.Children.forEach(r, (e) => {
			if (st(e)) {
				o = !0;
				let t = "child" in e.props ? e.props.child : e.props.children;
				for (; lt(t) && typeof ht == "function";) t = ht(t._payload);
				a = it(e, t), s.push(a?.props?.children);
			} else s.push(e);
		}), a ? a = _.cloneElement(a, void 0, s) : !o && _.Children.count(r) === 1 && _.isValidElement(r) && (a = r);
		let c = a ? ot(a) : void 0, l = w(n, c);
		if (!a) {
			if (r || r === 0) throw Error(o ? mt(e) : pt(e));
			return r;
		}
		let u = at(i, a.props ?? {});
		return a.type !== _.Fragment && (u.ref = n ? l : c), _.cloneElement(a, u);
	});
	return t.displayName = `${e}.Slot`, t;
}
O(nt, "createSlot");
var rt = Symbol.for("radix.slottable");
O(// @__NO_SIDE_EFFECTS__
function(e) {
	let t = /* @__PURE__ */ O((e) => "child" in e ? e.children(e.child) : e.children, "Slottable");
	return t.displayName = `${e}.Slottable`, t.__radixId = rt, t;
}, "createSlottable");
var it = /* @__PURE__ */ O((e, t) => "child" in e.props ? _.isValidElement(t) ? _.cloneElement(t, void 0, e.props.children(t.props.children)) : null : _.isValidElement(t) ? t : null, "getSlottableElementFromSlottable");
function at(e, t) {
	let n = { ...t };
	for (let r in t) {
		let i = e[r], a = t[r];
		/^on[A-Z]/.test(r) ? i && a ? n[r] = (...e) => {
			let t = a(...e);
			return i(...e), t;
		} : i && (n[r] = i) : r === "style" ? n[r] = {
			...i,
			...a
		} : r === "className" ? n[r] = [i, a].filter(Boolean).join(" ") : r === "aria-describedby" && (n[r] = ft(a, i));
	}
	return {
		...e,
		...n
	};
}
function ot(e) {
	let t = Object.getOwnPropertyDescriptor(e.props, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning;
	return n ? e.ref : (t = Object.getOwnPropertyDescriptor(e, "ref")?.get, (n = t && "isReactWarning" in t && t.isReactWarning) ? e.props.ref : e.props.ref || e.ref);
}
function st(e) {
	return _.isValidElement(e) && typeof e.type == "function" && "__radixId" in e.type && e.type.__radixId === rt;
}
O(at, "mergeProps"), O(ot, "getElementRef"), O(st, "isSlottable");
var ct = Symbol.for("react.lazy");
function lt(e) {
	return typeof e == "object" && !!e && "$$typeof" in e && e.$$typeof === ct && "_payload" in e && ut(e._payload);
}
function ut(e) {
	return typeof e == "object" && !!e && "then" in e;
}
function dt(e) {
	let t = e;
	for (; lt(t) && typeof ht == "function";) t = ht(t._payload);
	return t;
}
function ft(...e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of String(n).trim().split(/\s+/)) e && t.add(e);
	return t.size > 0 ? Array.from(t).join(" ") : void 0;
}
O(lt, "isLazyComponent"), O(ut, "isPromiseLike"), O(dt, "useUnwrappedLazy"), O(ft, "concatAriaDescribedby");
var pt = /* @__PURE__ */ O((e) => `${e} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), mt = /* @__PURE__ */ O((e) => `${e} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError"), ht = _.use, 
// node_modules/@radix-ui/react-primitive/dist/index.mjs
gt = Object.defineProperty, _t = [
	"a",
	"button",
	"div",
	"form",
	"h2",
	"h3",
	"img",
	"input",
	"label",
	"li",
	"nav",
	"ol",
	"p",
	"select",
	"span",
	"svg",
	"ul"
].reduce((e, t) => {
	let n = /* @__PURE__ */ nt(`Primitive.${t}`), r = _.forwardRef((e, r) => {
		let { asChild: i, ...a } = e, o = i ? n : t;
		return typeof window < "u" && (window[Symbol.for("radix-ui")] = !0), /* @__PURE__ */ T.jsx(o, {
			...a,
			ref: r
		});
	});
	return r.displayName = `Primitive.${t}`, {
		...e,
		[t]: r
	};
}, {});
function vt(e, t) {
	e && Ee.flushSync(() => e.dispatchEvent(t));
}
((e, t) => gt(e, "name", {
	value: t,
	configurable: !0
}))(vt, "dispatchDiscreteCustomEvent");
// node_modules/@radix-ui/react-use-callback-ref/dist/index.mjs
var yt = Object.defineProperty, bt = _.useInsertionEffect;
function xt(e) {
	let t = _.useRef(e);
	return typeof bt == "function" ? bt(() => {
		t.current = e;
	}) : fe(() => {
		t.current = e;
	}), _.useMemo(() => ((...e) => t.current?.(...e)), []);
}
((e, t) => yt(e, "name", {
	value: t,
	configurable: !0
}))(xt, "useCallbackRef");
// node_modules/@radix-ui/react-dismissable-layer/dist/index.mjs
var St = Object.defineProperty, Ct = (e, t) => St(e, "name", {
	value: t,
	configurable: !0
}), wt = "dismissableLayer.update", Tt = "dismissableLayer.pointerDownOutside", Et = "dismissableLayer.focusOutside", en, tn = _.createContext({
	layers: /* @__PURE__ */ new Set(),
	layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
	branches: /* @__PURE__ */ new Set(),
	dismissableSurfaces: /* @__PURE__ */ new Set()
}), nn = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ Ct(function(e, t) {
	let { disableOutsidePointerEvents: n = !1, deferPointerDownOutside: r = !1, onEscapeKeyDown: i, onPointerDownOutside: a, onFocusOutside: o, onInteractOutside: s, onDismiss: c, ...l } = e, u = _.useContext(tn), [d, f] = _.useState(null), p = d?.ownerDocument ?? globalThis?.document, [, m] = _.useState({}), h = w(t, f), g = Array.from(u.layers), [v] = [...u.layersWithOutsidePointerEventsDisabled].slice(-1), y = v ? g.indexOf(v) : -1, b = d ? g.indexOf(d) : -1, ee = u.layersWithOutsidePointerEventsDisabled.size > 0, te = b >= y, S = _.useRef(!1), ne = on((e) => {
		a?.(e), s?.(e), e.defaultPrevented || c?.();
	}, {
		ownerDocument: p,
		deferPointerDownOutside: r,
		isDeferredPointerDownOutsideRef: S,
		dismissableSurfaces: u.dismissableSurfaces,
		shouldHandlePointerDownOutside: _.useCallback((e) => {
			if (!(e instanceof Node)) return !1;
			let t = [...u.branches].some((t) => t.contains(e));
			return te && !t;
		}, [u.branches, te])
	}), C = sn((e) => {
		if (r && S.current) return;
		let t = e.target;
		[...u.branches].some((e) => e.contains(t)) || (o?.(e), s?.(e), e.defaultPrevented || c?.());
	}, p), re = d ? b === g.length - 1 : !1, ie = xt((e) => {
		e.key === "Escape" && (i?.(e), !e.defaultPrevented && c && (e.preventDefault(), c()));
	});
	return _.useEffect(() => {
		if (re) return p.addEventListener("keydown", ie, { capture: !0 }), () => p.removeEventListener("keydown", ie, { capture: !0 });
	}, [
		p,
		re,
		ie
	]), _.useEffect(() => {
		if (d) return n && (u.layersWithOutsidePointerEventsDisabled.size === 0 && (en = p.body.style.pointerEvents, p.body.style.pointerEvents = "none"), u.layersWithOutsidePointerEventsDisabled.add(d)), u.layers.add(d), cn(), () => {
			n && (u.layersWithOutsidePointerEventsDisabled.delete(d), u.layersWithOutsidePointerEventsDisabled.size === 0 && (p.body.style.pointerEvents = en));
		};
	}, [
		d,
		p,
		n,
		u
	]), _.useEffect(() => () => {
		d && (u.layers.delete(d), u.layersWithOutsidePointerEventsDisabled.delete(d), cn());
	}, [d, u]), _.useEffect(() => {
		let e = /* @__PURE__ */ Ct(() => m({}), "handleUpdate");
		return document.addEventListener(wt, e), () => document.removeEventListener(wt, e);
	}, []), /* @__PURE__ */ T.jsx(_t.div, {
		...l,
		ref: h,
		style: {
			pointerEvents: ee ? te ? "auto" : "none" : void 0,
			...e.style
		},
		onFocusCapture: x(e.onFocusCapture, C.onFocusCapture),
		onBlurCapture: x(e.onBlurCapture, C.onBlurCapture),
		onPointerDownCapture: x(e.onPointerDownCapture, ne.onPointerDownCapture)
	});
}, "DismissableLayer"));
function rn() {
	let e = _.useContext(tn), [t, n] = _.useState(null);
	return _.useEffect(() => {
		if (t) return e.dismissableSurfaces.add(t), () => {
			e.dismissableSurfaces.delete(t);
		};
	}, [t, e.dismissableSurfaces]), n;
}
Ct(rn, "useDismissableLayerSurface");
var an = /* @__PURE__ */ Ct(() => !0, "IS_TRUE");
function on(e, t) {
	let { ownerDocument: n = globalThis?.document, deferPointerDownOutside: r = !1, isDeferredPointerDownOutsideRef: i, dismissableSurfaces: a, shouldHandlePointerDownOutside: o = an } = t, s = xt(e), c = _.useRef(!1), l = _.useRef(!1), u = _.useRef(/* @__PURE__ */ new Map()), d = _.useRef(() => {});
	return _.useEffect(() => {
		function e() {
			l.current = !1, i.current = !1, u.current.clear();
		}
		function t() {
			return Array.from(u.current.values()).some(Boolean);
		}
		function f(e) {
			if (!l.current) return;
			let t = e.target;
			t instanceof Node && [...a].some((e) => e.contains(t)) || u.current.set(e.type, !0), e.type === "click" && window.setTimeout(() => {
				l.current && d.current();
			}, 0);
		}
		function p(e) {
			l.current && u.current.set(e.type, !1);
		}
		Ct(e, "resetOutsideInteraction"), Ct(t, "isOutsideInteractionIntercepted"), Ct(f, "handleInteractionCapture"), Ct(p, "handleInteractionBubble");
		let m = /* @__PURE__ */ Ct((a) => {
			if (a.target && !c.current) {
				let f = function() {
					n.removeEventListener("click", d.current);
					let r = t();
					e(), r || ln(Tt, s, p, { discrete: !0 });
				};
				if (Ct(f, "handleAndDispatchPointerDownOutsideEvent"), !o(a.target)) {
					n.removeEventListener("click", d.current), e(), c.current = !1;
					return;
				}
				let p = { originalEvent: a };
				l.current = !0, i.current = r && a.button === 0, u.current.clear(), !r || a.button !== 0 ? f() : (n.removeEventListener("click", d.current), d.current = f, n.addEventListener("click", d.current, { once: !0 }));
			} else n.removeEventListener("click", d.current), e();
			c.current = !1;
		}, "handlePointerDown"), h = [
			"pointerup",
			"mousedown",
			"mouseup",
			"touchstart",
			"touchend",
			"click"
		];
		for (let e of h) n.addEventListener(e, f, !0), n.addEventListener(e, p);
		let g = window.setTimeout(() => {
			n.addEventListener("pointerdown", m);
		}, 0);
		return () => {
			window.clearTimeout(g), n.removeEventListener("pointerdown", m), n.removeEventListener("click", d.current);
			for (let e of h) n.removeEventListener(e, f, !0), n.removeEventListener(e, p);
		};
	}, [
		n,
		s,
		r,
		i,
		a,
		o
	]), { onPointerDownCapture: /* @__PURE__ */ Ct(() => c.current = !0, "onPointerDownCapture") };
}
function sn(e, t = globalThis?.document) {
	let n = xt(e), r = _.useRef(!1);
	return _.useEffect(() => {
		let e = /* @__PURE__ */ Ct((e) => {
			e.target && !r.current && ln(Et, n, { originalEvent: e }, { discrete: !1 });
		}, "handleFocus");
		return t.addEventListener("focusin", e), () => t.removeEventListener("focusin", e);
	}, [t, n]), {
		onFocusCapture: /* @__PURE__ */ Ct(() => r.current = !0, "onFocusCapture"),
		onBlurCapture: /* @__PURE__ */ Ct(() => r.current = !1, "onBlurCapture")
	};
}
function cn() {
	let e = new CustomEvent(wt);
	document.dispatchEvent(e);
}
function ln(e, t, n, { discrete: r }) {
	let i = n.originalEvent.target, a = new CustomEvent(e, {
		bubbles: !1,
		cancelable: !0,
		detail: n
	});
	t && i.addEventListener(e, t, { once: !0 }), r ? vt(i, a) : i.dispatchEvent(a);
}
Ct(on, "usePointerDownOutside"), Ct(sn, "useFocusOutside"), Ct(cn, "dispatchUpdate"), Ct(ln, "handleAndDispatchCustomEvent");
// node_modules/@radix-ui/react-focus-scope/dist/index.mjs
var un = Object.defineProperty, k = (e, t) => un(e, "name", {
	value: t,
	configurable: !0
}), dn = "focusScope.autoFocusOnMount", fn = "focusScope.autoFocusOnUnmount", pn = {
	bubbles: !1,
	cancelable: !0
}, mn = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ k(function(e, t) {
	let { loop: n = !1, trapped: r = !1, branches: i, onMountAutoFocus: a, onUnmountAutoFocus: o, ...s } = e, [c, l] = _.useState(null), u = xt(a), d = xt(o), f = _.useRef(null), p = w(t, l), m = _.useRef(i);
	_.useEffect(() => {
		m.current = i;
	});
	let h = _.useCallback((e) => e ? c?.contains(e) ? !0 : !!m.current?.some((t) => t.contains(e)) : !1, [c]), g = _.useRef({
		paused: !1,
		pause() {
			this.paused = !0;
		},
		resume() {
			this.paused = !1;
		}
	}).current;
	_.useEffect(() => {
		if (r) {
			let e = function(e) {
				if (g.paused || !c) return;
				let t = e.target;
				h(t) ? f.current = t : wn(f.current, { select: !0 });
			}, t = function(e) {
				if (g.paused || !c) return;
				let t = e.relatedTarget;
				t !== null && (h(t) || wn(f.current, { select: !0 }));
			}, n = function(e) {
				if (document.activeElement === document.body) for (let t of e) t.removedNodes.length > 0 && wn(c);
			};
			k(e, "handleFocusIn"), k(t, "handleFocusOut"), k(n, "handleMutations"), document.addEventListener("focusin", e), document.addEventListener("focusout", t);
			let r = new MutationObserver(n);
			return c && r.observe(c, {
				childList: !0,
				subtree: !0
			}), () => {
				document.removeEventListener("focusin", e), document.removeEventListener("focusout", t), r.disconnect();
			};
		}
	}, [
		r,
		c,
		g.paused,
		h
	]), _.useEffect(() => {
		if (c) {
			Tn.add(g);
			let e = document.activeElement;
			if (!c.contains(e)) {
				let t = new CustomEvent(dn, pn);
				c.addEventListener(dn, u), c.dispatchEvent(t), t.defaultPrevented || (vn(tr(bn(c)), { select: !0 }), document.activeElement === e && wn(c));
			}
			return () => {
				c.removeEventListener(dn, u);
				let t = c.ownerDocument, n = CustomEvent;
				setTimeout(() => {
					let r = new n(fn, pn);
					c.addEventListener(fn, d), c.dispatchEvent(r), r.defaultPrevented || wn(e ?? t.body, { select: !0 }), c.removeEventListener(fn, d), Tn.remove(g);
				}, 0);
			};
		}
	}, [
		c,
		u,
		d,
		g
	]);
	let v = _.useCallback((e) => {
		if (!n && !r || g.paused) return;
		let t = e.key === "Tab" && !e.altKey && !e.ctrlKey && !e.metaKey, i = document.activeElement;
		if (t && i) {
			let t = e.currentTarget, [r, a] = yn(t);
			r && a ? !e.shiftKey && i === a ? (e.preventDefault(), n && wn(r, { select: !0 })) : e.shiftKey && i === r && (e.preventDefault(), n && wn(a, { select: !0 })) : i === t && e.preventDefault();
		}
	}, [
		n,
		r,
		g.paused
	]);
	return /* @__PURE__ */ T.jsx(_t.div, {
		tabIndex: -1,
		...s,
		ref: p,
		onKeyDown: v
	});
}, "FocusScope")), hn = _.createContext(null);
function gn({ registry: e, children: t }) {
	return e ? /* @__PURE__ */ T.jsx(hn.Provider, {
		value: e,
		children: t
	}) : t;
}
function _n() {
	let [e, t] = _.useState([]);
	return {
		nodes: e,
		registry: _.useMemo(() => ({
			add: /* @__PURE__ */ k((e) => t((t) => t.includes(e) ? t : [...t, e]), "add"),
			remove: /* @__PURE__ */ k((e) => t((t) => t.filter((t) => t !== e)), "remove")
		}), [])
	};
}
function vn(e, { select: t = !1 } = {}) {
	let n = document.activeElement;
	for (let r of e) if (wn(r, { select: t }), document.activeElement !== n) return;
}
function yn(e) {
	let t = bn(e);
	return [xn(t, e), xn(t.reverse(), e)];
}
function bn(e) {
	let t = [], n = e.ownerDocument.createTreeWalker(e, NodeFilter.SHOW_ELEMENT, { acceptNode: /* @__PURE__ */ k((e) => {
		let t = e.tagName === "INPUT" && e.type === "hidden";
		return e.disabled || e.hidden || t ? NodeFilter.FILTER_SKIP : e.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
	}, "acceptNode") });
	for (; n.nextNode();) t.push(n.currentNode);
	return t;
}
function xn(e, t) {
	let n = typeof t.checkVisibility == "function" && t.checkVisibility({ checkVisibilityCSS: !0 });
	for (let r of e) if (!(n ? !r.checkVisibility({ checkVisibilityCSS: !0 }) : Sn(r, { upTo: t }))) return r;
}
function Sn(e, { upTo: t }) {
	if (getComputedStyle(e).visibility === "hidden") return !0;
	for (; e;) {
		if (t !== void 0 && e === t) return !1;
		if (getComputedStyle(e).display === "none") return !0;
		e = e.parentElement;
	}
	return !1;
}
function Cn(e) {
	return e.tagName === "INPUT" && typeof e.select == "function";
}
function wn(e, { select: t = !1 } = {}) {
	if (e && e.focus) {
		let n = (e.ownerDocument ?? document).activeElement;
		e.focus({ preventScroll: !0 }), e !== n && Cn(e) && t && e.select();
	}
}
k(gn, "FocusScopeBranchProvider"), k(_n, "useFocusScopeBranchRegistry"), k(function(e) {
	let t = _.useContext(hn);
	_.useEffect(() => {
		if (e && t) return t.add(e), () => t.remove(e);
	}, [e, t]);
}, "useFocusScopeBranch"), k(vn, "focusFirst"), k(yn, "getTabbableEdges"), k(bn, "getTabbableCandidates"), k(xn, "findVisible"), k(Sn, "isHidden"), k(Cn, "isSelectableInput"), k(wn, "focus");
var Tn = En();
function En() {
	let e = [];
	return {
		add(t) {
			let n = e[0];
			t !== n && n?.pause(), e = er(e, t), e.unshift(t);
		},
		remove(t) {
			e = er(e, t), e[0]?.resume();
		}
	};
}
function er(e, t) {
	let n = [...e], r = n.indexOf(t);
	return r !== -1 && n.splice(r, 1), n;
}
function tr(e) {
	return e.filter((e) => e.tagName !== "A");
}
k(En, "createFocusScopesStack"), k(er, "arrayRemove"), k(tr, "removeLinks");
// node_modules/@radix-ui/react-portal/dist/index.mjs
var nr = Object.defineProperty, rr = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ((e, t) => nr(e, "name", {
	value: t,
	configurable: !0
}))(function(e, t) {
	let { container: n, ...r } = e, [i, a] = _.useState(!1);
	fe(() => a(!0), []);
	let o = n || i && globalThis?.document?.body;
	return o ? Ee.createPortal(/* @__PURE__ */ T.jsx(_t.div, {
		...r,
		ref: t
	}), o) : null;
}, "Portal")), 
// node_modules/@radix-ui/react-presence/dist/index.mjs
ir = Object.defineProperty, ar = (e, t) => ir(e, "name", {
	value: t,
	configurable: !0
});
function or(e, t) {
	return _.useReducer((e, n) => t[e][n] ?? e, e);
}
ar(or, "useStateMachine");
var sr = /* @__PURE__ */ ar((e) => {
	let { present: t, children: n } = e, r = cr(t), i = typeof n == "function" ? n({ present: r.isPresent }) : _.Children.only(n), a = ur(r.ref, fr(i));
	return typeof n == "function" || r.isPresent ? _.cloneElement(i, { ref: a }) : null;
}, "Presence");
function cr(e) {
	let [t, n] = _.useState(), r = _.useRef(null), i = _.useRef(e), a = _.useRef("none"), o = _.useRef(void 0), [s, c] = or(e ? "mounted" : "unmounted", {
		mounted: {
			UNMOUNT: "unmounted",
			ANIMATION_OUT: "unmountSuspended"
		},
		unmountSuspended: {
			MOUNT: "mounted",
			ANIMATION_END: "unmounted"
		},
		unmounted: { MOUNT: "mounted" }
	});
	return _.useEffect(() => {
		s === "mounted" ? (a.current = o.current ?? dr(r.current), o.current = void 0) : a.current = "none";
	}, [s]), fe(() => {
		let t = r.current, n = i.current;
		if (n !== e) {
			let r = a.current, s = dr(t);
			e ? (o.current = s, c("MOUNT")) : s === "none" || t?.display === "none" ? c("UNMOUNT") : c(n && r !== s ? "ANIMATION_OUT" : "UNMOUNT"), i.current = e;
		}
	}, [e, c]), fe(() => {
		if (t) {
			let e, n = t.ownerDocument.defaultView ?? window, o = /* @__PURE__ */ ar((a) => {
				let o = dr(r.current).includes(CSS.escape(a.animationName));
				if (a.target === t && o && (c("ANIMATION_END"), !i.current)) {
					let r = t.style.animationFillMode;
					t.style.animationFillMode = "forwards", e = n.setTimeout(() => {
						t.style.animationFillMode === "forwards" && (t.style.animationFillMode = r);
					});
				}
			}, "handleAnimationEnd"), s = /* @__PURE__ */ ar((e) => {
				e.target === t && (a.current = dr(r.current));
			}, "handleAnimationStart");
			return t.addEventListener("animationstart", s), t.addEventListener("animationcancel", o), t.addEventListener("animationend", o), () => {
				n.clearTimeout(e), t.removeEventListener("animationstart", s), t.removeEventListener("animationcancel", o), t.removeEventListener("animationend", o);
			};
		}
		c("ANIMATION_END");
	}, [t, c]), {
		isPresent: ["mounted", "unmountSuspended"].includes(s),
		ref: _.useCallback((e) => {
			if (e) {
				let t = getComputedStyle(e);
				r.current = t, o.current = dr(t);
			} else r.current = null;
			n(e);
		}, [])
	};
}
function lr(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
function ur(...e) {
	let t = _.useRef(e);
	return t.current = e, _.useCallback((e) => {
		let n = t.current, r = !1, i = n.map((t) => {
			let n = lr(t, e);
			return !r && typeof n == "function" && (r = !0), n;
		});
		if (r) return () => {
			for (let e = 0; e < i.length; e++) {
				let t = i[e];
				typeof t == "function" ? t() : lr(n[e], null);
			}
		};
	}, []);
}
function dr(e) {
	return e?.animationName || "none";
}
function fr(e) {
	let t = Object.getOwnPropertyDescriptor(e.props, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning;
	return n ? e.ref : (t = Object.getOwnPropertyDescriptor(e, "ref")?.get, (n = t && "isReactWarning" in t && t.isReactWarning) ? e.props.ref : e.props.ref || e.ref);
}
ar(cr, "usePresence"), ar(lr, "setRef"), ar(ur, "useStableComposedRefs"), ar(dr, "getAnimationName"), ar(fr, "getElementRef");
// node_modules/@radix-ui/react-focus-guards/dist/index.mjs
var pr = Object.defineProperty, mr = (e, t) => pr(e, "name", {
	value: t,
	configurable: !0
}), hr = 0, A = null;
function gr() {
	_.useEffect(() => {
		A ||= {
			start: _r(),
			end: _r()
		};
		let { start: e, end: t } = A;
		return document.body.firstElementChild !== e && document.body.insertAdjacentElement("afterbegin", e), document.body.lastElementChild !== t && document.body.insertAdjacentElement("beforeend", t), hr++, () => {
			hr === 1 && (A?.start.remove(), A?.end.remove(), A = null), hr = Math.max(0, hr - 1);
		};
	}, []);
}
function _r() {
	let e = document.createElement("span");
	return e.setAttribute("data-radix-focus-guard", ""), e.tabIndex = 0, e.style.outline = "none", e.style.opacity = "0", e.style.position = "fixed", e.style.pointerEvents = "none", e;
}
mr(function(e) {
	return gr(), e.children;
}, "FocusGuards"), mr(gr, "useFocusGuards"), mr(_r, "createFocusGuard");
// node_modules/tslib/tslib.es6.mjs
var vr = function() {
	return (vr = Object.assign || function(e) {
		for (var t, n = 1, r = arguments.length; n < r; n++) for (var i in t = arguments[n]) Object.prototype.hasOwnProperty.call(t, i) && (e[i] = t[i]);
		return e;
	}).apply(this, arguments);
};
function yr(e, t) {
	var n = {};
	for (var r in e) Object.prototype.hasOwnProperty.call(e, r) && t.indexOf(r) < 0 && (n[r] = e[r]);
	if (e != null && typeof Object.getOwnPropertySymbols == "function") for (var i = 0, r = Object.getOwnPropertySymbols(e); i < r.length; i++) t.indexOf(r[i]) < 0 && Object.prototype.propertyIsEnumerable.call(e, r[i]) && (n[r[i]] = e[r[i]]);
	return n;
}
// node_modules/react-remove-scroll-bar/dist/es2015/constants.js
var br = "right-scroll-bar-position", xr = "width-before-scroll-bar", Sr = "with-scroll-bars-hidden", Cr = "--removed-body-scroll-bar-size";
// node_modules/use-callback-ref/dist/es2015/assignRef.js
function j(e, t) {
	return typeof e == "function" ? e(t) : e && (e.current = t), e;
}
// node_modules/use-callback-ref/dist/es2015/useMergeRef.js
var wr = typeof window < "u" ? v.useLayoutEffect : v.useEffect, Tr = /* @__PURE__ */ new WeakMap();
// node_modules/use-sidecar/dist/es2015/medium.js
function Er(e) {
	return e;
}
// node_modules/use-sidecar/dist/es2015/exports.js
var ei = function(e) {
	var t = e.sideCar, n = yr(e, ["sideCar"]);
	if (!t) throw Error("Sidecar: please provide `sideCar` property to import the right car");
	var r = t.read();
	if (!r) throw Error("Sidecar medium not found");
	return v.createElement(r, vr({}, n));
};
ei.isSideCarExport = !0;
// node_modules/react-remove-scroll/dist/es2015/medium.js
var ti = function(e) {
	e === void 0 && (e = {});
	var t = function(e, t) {
		t === void 0 && (t = Er);
		var n = [], r = !1;
		return {
			read: function() {
				if (r) throw Error("Sidecar: could not `read` from an `assigned` medium. `read` could be used only with `useMedium`.");
				return n.length ? n[n.length - 1] : e;
			},
			useMedium: function(e) {
				var i = t(e, r);
				return n.push(i), function() {
					n = n.filter(function(e) {
						return e !== i;
					});
				};
			},
			assignSyncMedium: function(e) {
				for (r = !0; n.length;) {
					var t = n;
					n = [], t.forEach(e);
				}
				n = {
					push: function(t) {
						return e(t);
					},
					filter: function() {
						return n;
					}
				};
			},
			assignMedium: function(e) {
				r = !0;
				var t = [];
				if (n.length) {
					var i = n;
					n = [], i.forEach(e), t = n;
				}
				var a = function() {
					var n = t;
					t = [], n.forEach(e);
				}, o = function() {
					return Promise.resolve().then(a);
				};
				o(), n = {
					push: function(e) {
						t.push(e), o();
					},
					filter: function(e) {
						return t = t.filter(e), n;
					}
				};
			}
		};
	}(null);
	return t.options = vr({
		async: !0,
		ssr: !1
	}, e), t;
}(), 
// node_modules/react-remove-scroll/dist/es2015/UI.js
ni = function() {}, ri = v.forwardRef(function(e, t) {
	var n = v.useRef(null), r = v.useState({
		onScrollCapture: ni,
		onWheelCapture: ni,
		onTouchMoveCapture: ni
	}), i = r[0], a = r[1], o = e.forwardProps, s = e.children, c = e.className, l = e.removeScrollBar, u = e.enabled, d = e.shards, f = e.sideCar, p = e.noRelative, m = e.noIsolation, h = e.inert, g = e.allowPinchZoom, _ = e.as, y = _ === void 0 ? "div" : _, b = e.gapMode, ee = yr(e, [
		"forwardProps",
		"children",
		"className",
		"removeScrollBar",
		"enabled",
		"shards",
		"sideCar",
		"noRelative",
		"noIsolation",
		"inert",
		"allowPinchZoom",
		"as",
		"gapMode"
	]), te = function(e, t) {
		var n = (
		// node_modules/use-callback-ref/dist/es2015/useRef.js
		function(e, t) {
			var n = v.useState(function() {
				return {
					value: e,
					callback: t,
					facade: {
						get current() {
							return n.value;
						},
						set current(e) {
							var t = n.value;
							t !== e && (n.value = e, n.callback(e, t));
						}
					}
				};
			})[0];
			return n.callback = t, n.facade;
		})(null, function(t) {
			return e.forEach(function(e) {
				return j(e, t);
			});
		});
		return wr(function() {
			var t = Tr.get(n);
			if (t) {
				var r = new Set(t), i = new Set(e), a = n.current;
				r.forEach(function(e) {
					i.has(e) || j(e, null);
				}), i.forEach(function(e) {
					r.has(e) || j(e, a);
				});
			}
			Tr.set(n, e);
		}, [e]), n;
	}([n, t]), x = vr(vr({}, ee), i);
	return v.createElement(v.Fragment, null, u && v.createElement(f, {
		sideCar: ti,
		removeScrollBar: l,
		shards: d,
		noRelative: p,
		noIsolation: m,
		inert: h,
		setCallbacks: a,
		allowPinchZoom: !!g,
		lockRef: n,
		gapMode: b
	}), o ? v.cloneElement(v.Children.only(s), vr(vr({}, x), { ref: te })) : v.createElement(y, vr({}, x, {
		className: c,
		ref: te
	}), s));
});
ri.defaultProps = {
	enabled: !0,
	removeScrollBar: !0,
	inert: !1
}, ri.classNames = {
	fullWidth: xr,
	zeroRight: br
};
var ii = function() {
	if (typeof __webpack_nonce__ < "u") return __webpack_nonce__;
}, ai = function() {
	var e = 0, t = null;
	return {
		add: function(n) {
			e == 0 && (t = (
			// node_modules/react-style-singleton/dist/es2015/singleton.js
			function() {
				if (!document) return null;
				var e = document.createElement("style");
				e.type = "text/css";
				var t = ii();
				return t && e.setAttribute("nonce", t), e;
			})()) && (function(e, t) {
				e.styleSheet ? e.styleSheet.cssText = t : e.appendChild(document.createTextNode(t));
			}(t, n), function(e) {
				(document.head || document.getElementsByTagName("head")[0]).appendChild(e);
			}(t)), e++;
		},
		remove: function() {
			!--e && t && (t.parentNode && t.parentNode.removeChild(t), t = null);
		}
	};
}, 
// node_modules/react-style-singleton/dist/es2015/hook.js
oi = function() {
	var e = ai();
	return function(t, n) {
		v.useEffect(function() {
			return e.add(t), function() {
				e.remove();
			};
		}, [t && n]);
	};
}, 
// node_modules/react-style-singleton/dist/es2015/component.js
si = function() {
	var e = oi();
	return function(t) {
		return e(t.styles, t.dynamic), null;
	};
}, 
// node_modules/react-remove-scroll-bar/dist/es2015/utils.js
ci = {
	left: 0,
	top: 0,
	right: 0,
	gap: 0
}, li = function(e) {
	return parseInt(e || "", 10) || 0;
}, ui = function(e) {
	var t = window.getComputedStyle(document.body), n = t[e === "padding" ? "paddingLeft" : "marginLeft"], r = t[e === "padding" ? "paddingTop" : "marginTop"], i = t[e === "padding" ? "paddingRight" : "marginRight"];
	return [
		li(n),
		li(r),
		li(i)
	];
}, di = function(e) {
	if (e === void 0 && (e = "margin"), typeof window > "u") return ci;
	var t = ui(e), n = document.documentElement.clientWidth, r = window.innerWidth;
	return {
		left: t[0],
		top: t[1],
		right: t[2],
		gap: Math.max(0, r - n + t[2] - t[0])
	};
}, 
// node_modules/react-remove-scroll-bar/dist/es2015/component.js
fi = si(), pi = "data-scroll-locked", mi = function(e, t, n, r) {
	var i = e.left, a = e.top, o = e.right, s = e.gap;
	return n === void 0 && (n = "margin"), `
  .${Sr} {
   overflow: hidden ${r};
   padding-right: ${s}px ${r};
  }
  body[${pi}] {
    overflow: hidden ${r};
    overscroll-behavior: contain;
    ${[
		t && `position: relative ${r};`,
		n === "margin" && `
    padding-left: ${i}px;
    padding-top: ${a}px;
    padding-right: ${o}px;
    margin-left:0;
    margin-top:0;
    margin-right: ${s}px ${r};
    `,
		n === "padding" && `padding-right: ${s}px ${r};`
	].filter(Boolean).join("")}
  }
  
  .${br} {
    right: ${s}px ${r};
  }
  
  .${xr} {
    margin-right: ${s}px ${r};
  }
  
  .${br} .${br} {
    right: 0 ${r};
  }
  
  .${xr} .${xr} {
    margin-right: 0 ${r};
  }
  
  body[${pi}] {
    ${Cr}: ${s}px;
  }
`;
}, hi = function() {
	var e = parseInt(document.body.getAttribute("data-scroll-locked") || "0", 10);
	return isFinite(e) ? e : 0;
}, gi = function() {
	v.useEffect(function() {
		return document.body.setAttribute(pi, (hi() + 1).toString()), function() {
			var e = hi() - 1;
			e <= 0 ? document.body.removeAttribute(pi) : document.body.setAttribute(pi, e.toString());
		};
	}, []);
}, _i = function(e) {
	var t = e.noRelative, n = e.noImportant, r = e.gapMode, i = r === void 0 ? "margin" : r;
	gi();
	var a = v.useMemo(function() {
		return di(i);
	}, [i]);
	return v.createElement(fi, { styles: mi(a, !t, i, n ? "" : "!important") });
}, 
// node_modules/react-remove-scroll/dist/es2015/aggresiveCapture.js
vi = !1;
if (typeof window < "u") try {
	var yi = Object.defineProperty({}, "passive", { get: function() {
		return vi = !0, !0;
	} });
	window.addEventListener("test", yi, yi), window.removeEventListener("test", yi, yi);
} catch {
	vi = !1;
}
var bi = vi ? { passive: !1 } : !1, xi = function(e, t) {
	if (!(e instanceof Element)) return !1;
	var n = window.getComputedStyle(e);
	return n[t] !== "hidden" && (n.overflowY !== n.overflowX || e.tagName === "TEXTAREA" || n[t] !== "visible");
}, Si = function(e, t) {
	var n = t.ownerDocument, r = t;
	do {
		if (typeof ShadowRoot < "u" && r instanceof ShadowRoot && (r = r.host), Ci(e, r)) {
			var i = wi(e, r);
			if (i[1] > i[2]) return !0;
		}
		r = r.parentNode;
	} while (r && r !== n.body);
	return !1;
}, Ci = function(e, t) {
	return e === "v" ? function(e) {
		return xi(e, "overflowY");
	}(t) : function(e) {
		return xi(e, "overflowX");
	}(t);
}, wi = function(e, t) {
	return e === "v" ? [
		t.scrollTop,
		t.scrollHeight,
		t.clientHeight
	] : [
		t.scrollLeft,
		t.scrollWidth,
		t.clientWidth
	];
}, Ti = function(e, t, n, r, i) {
	var a = function(e, t) {
		return e === "h" && t === "rtl" ? -1 : 1;
	}(e, window.getComputedStyle(t).direction), o = a * r, s = n.target, c = t.contains(s), l = !1, u = o > 0, d = 0, f = 0;
	do {
		if (!s) break;
		var p = wi(e, s), m = p[0], h = p[1] - p[2] - a * m;
		(m || h) && Ci(e, s) && (d += h, f += m);
		var g = s.parentNode;
		s = g && g.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? g.host : g;
	} while (!c && s !== document.body || c && (t.contains(s) || t === s));
	return (u && (i && Math.abs(d) < 1 || !i && o > d) || !u && (i && Math.abs(f) < 1 || !i && -o > f)) && (l = !0), l;
}, 
// node_modules/react-remove-scroll/dist/es2015/SideEffect.js
Ei = function(e) {
	return "changedTouches" in e ? [e.changedTouches[0].clientX, e.changedTouches[0].clientY] : [0, 0];
}, ea = function(e) {
	return [e.deltaX, e.deltaY];
}, ta = function(e) {
	return e && "current" in e ? e.current : e;
}, na = function(e, t) {
	return e[0] === t[0] && e[1] === t[1];
}, ra = function(e) {
	return `
  .block-interactivity-${e} {pointer-events: none;}
  .allow-interactivity-${e} {pointer-events: all;}
`;
}, ia = 0, aa = [], 
// node_modules/react-remove-scroll/dist/es2015/sidecar.js
oa = function(e, t) {
	return e.useMedium(t), ei;
}(ti, function(e) {
	var t = v.useRef([]), n = v.useRef([0, 0]), r = v.useRef(), i = v.useState(ia++)[0], a = v.useState(si)[0], o = v.useRef(e);
	v.useEffect(function() {
		o.current = e;
	}, [e]), v.useEffect(function() {
		if (e.inert) {
			document.body.classList.add(`block-interactivity-${i}`);
			var t = function(e, t, n) {
				for (var r = 0, i = t.length, a; r < i; r++) (a || !(r in t)) && (a ||= Array.prototype.slice.call(t, 0, r), a[r] = t[r]);
				return e.concat(a || Array.prototype.slice.call(t));
			}([e.lockRef.current], (e.shards || []).map(ta), !0).filter(Boolean);
			return t.forEach(function(e) {
				return e.classList.add(`allow-interactivity-${i}`);
			}), function() {
				document.body.classList.remove(`block-interactivity-${i}`), t.forEach(function(e) {
					return e.classList.remove(`allow-interactivity-${i}`);
				});
			};
		}
	}, [
		e.inert,
		e.lockRef.current,
		e.shards
	]);
	var s = v.useCallback(function(e, t) {
		if ("touches" in e && e.touches.length === 2 || e.type === "wheel" && e.ctrlKey) return !o.current.allowPinchZoom;
		var i = Ei(e), a = n.current, s = "deltaX" in e ? e.deltaX : a[0] - i[0], c = "deltaY" in e ? e.deltaY : a[1] - i[1], l, u = e.target, d = Math.abs(s) > Math.abs(c) ? "h" : "v";
		if ("touches" in e && d === "h" && u.type === "range") return !1;
		var f = window.getSelection(), p = f && f.anchorNode;
		if (p && (p === u || p.contains(u))) return !1;
		var m = Si(d, u);
		if (!m) return !0;
		if (m ? l = d : (l = d === "v" ? "h" : "v", m = Si(d, u)), !m) return !1;
		if (!r.current && "changedTouches" in e && (s || c) && (r.current = l), !l) return !0;
		var h = r.current || l;
		return Ti(h, t, e, h === "h" ? s : c, !0);
	}, []), c = v.useCallback(function(e) {
		var n = e;
		if (aa.length && aa[aa.length - 1] === a) {
			var r = "deltaY" in n ? ea(n) : Ei(n), i = t.current.filter(function(e) {
				return e.name === n.type && (e.target === n.target || n.target === e.shadowParent) && na(e.delta, r);
			})[0];
			if (i && i.should) n.cancelable && n.preventDefault();
			else if (!i) {
				var c = (o.current.shards || []).map(ta).filter(Boolean).filter(function(e) {
					return e.contains(n.target);
				});
				(c.length > 0 ? s(n, c[0]) : !o.current.noIsolation) && n.cancelable && n.preventDefault();
			}
		}
	}, []), l = v.useCallback(function(e, n, r, i) {
		var a = {
			name: e,
			delta: n,
			target: r,
			should: i,
			shadowParent: function(e) {
				for (var t = null; e !== null;) e instanceof ShadowRoot && (t = e.host, e = e.host), e = e.parentNode;
				return t;
			}(r)
		};
		t.current.push(a), setTimeout(function() {
			t.current = t.current.filter(function(e) {
				return e !== a;
			});
		}, 1);
	}, []), u = v.useCallback(function(e) {
		n.current = Ei(e), r.current = void 0;
	}, []), d = v.useCallback(function(t) {
		l(t.type, ea(t), t.target, s(t, e.lockRef.current));
	}, []), f = v.useCallback(function(t) {
		l(t.type, Ei(t), t.target, s(t, e.lockRef.current));
	}, []);
	v.useEffect(function() {
		return aa.push(a), e.setCallbacks({
			onScrollCapture: d,
			onWheelCapture: d,
			onTouchMoveCapture: f
		}), document.addEventListener("wheel", c, bi), document.addEventListener("touchmove", c, bi), document.addEventListener("touchstart", u, bi), function() {
			aa = aa.filter(function(e) {
				return e !== a;
			}), document.removeEventListener("wheel", c, bi), document.removeEventListener("touchmove", c, bi), document.removeEventListener("touchstart", u, bi);
		};
	}, []);
	var p = e.removeScrollBar, m = e.inert;
	return v.createElement(v.Fragment, null, m ? v.createElement(a, { styles: ra(i) }) : null, p ? v.createElement(_i, {
		noRelative: e.noRelative,
		gapMode: e.gapMode
	}) : null);
}), 
// node_modules/react-remove-scroll/dist/es2015/Combination.js
sa = v.forwardRef(function(e, t) {
	return v.createElement(ri, vr({}, e, {
		ref: t,
		sideCar: oa
	}));
});
sa.classNames = ri.classNames;
var ca = /* @__PURE__ */ new WeakMap(), la = /* @__PURE__ */ new WeakMap(), ua = {}, da = 0, fa = function(e) {
	return e && (e.host || fa(e.parentNode));
}, pa = function(e, t, n, r) {
	var i = function(e, t) {
		return t.map(function(t) {
			if (e.contains(t)) return t;
			var n = fa(t);
			return n && e.contains(n) ? n : (console.error("aria-hidden", t, "in not contained inside", e, ". Doing nothing"), null);
		}).filter(function(e) {
			return !!e;
		});
	}(t, Array.isArray(e) ? e : [e]);
	ua[n] || (ua[n] = /* @__PURE__ */ new WeakMap());
	var a = ua[n], o = [], s = /* @__PURE__ */ new Set(), c = new Set(i), l = function(e) {
		e && !s.has(e) && (s.add(e), l(e.parentNode));
	};
	i.forEach(l);
	var u = function(e) {
		e && !c.has(e) && Array.prototype.forEach.call(e.children, function(e) {
			if (s.has(e)) u(e);
			else try {
				var t = e.getAttribute(r), i = t !== null && t !== "false", c = (ca.get(e) || 0) + 1, l = (a.get(e) || 0) + 1;
				ca.set(e, c), a.set(e, l), o.push(e), c === 1 && i && la.set(e, !0), l === 1 && e.setAttribute(n, "true"), i || e.setAttribute(r, "true");
			} catch (t) {
				console.error("aria-hidden: cannot operate on ", e, t);
			}
		});
	};
	return u(t), s.clear(), da++, function() {
		o.forEach(function(e) {
			var t = ca.get(e) - 1, i = a.get(e) - 1;
			ca.set(e, t), a.set(e, i), t || (la.has(e) || e.removeAttribute(r), la.delete(e)), i || e.removeAttribute(n);
		}), --da || (ca = /* @__PURE__ */ new WeakMap(), ca = /* @__PURE__ */ new WeakMap(), la = /* @__PURE__ */ new WeakMap(), ua = {});
	};
}, ma = function(e, t, n) {
	n === void 0 && (n = "data-aria-hidden");
	var r = Array.from(Array.isArray(e) ? e : [e]), i = t || (typeof document > "u" ? null : (Array.isArray(e) ? e[0] : e).ownerDocument.body);
	return i ? (r.push.apply(r, Array.from(i.querySelectorAll("[aria-live], script"))), pa(r, i, n, "aria-hidden")) : function() {
		return null;
	};
}, 
// node_modules/@radix-ui/react-dialog/dist/index.mjs
ha = Object.defineProperty, ga = (e, t) => ha(e, "name", {
	value: t,
	configurable: !0
}), _a = "Dialog", [va, ya] = /* @__PURE__ */ ue(_a), [ba, xa] = va(_a), Sa = /* @__PURE__ */ ga((e) => {
	let { __scopeDialog: t, children: n, open: r, defaultOpen: i, onOpenChange: a, modal: o = !0 } = e, s = _.useRef(null), c = _.useRef(null), { nodes: l, registry: u } = _n(), [d, f] = E({
		prop: r,
		defaultProp: i ?? !1,
		onChange: a,
		caller: _a
	}), [p, m] = _.useState(0), [h, g] = _.useState(0);
	return /* @__PURE__ */ T.jsx(ba, {
		scope: t,
		triggerRef: s,
		contentRef: c,
		contentId: ge(),
		titleId: ge(),
		descriptionId: ge(),
		titlePresent: p > 0,
		descriptionPresent: h > 0,
		setTitleCount: m,
		setDescriptionCount: g,
		open: d,
		onOpenChange: f,
		onOpenToggle: _.useCallback(() => f((e) => !e), [f]),
		modal: o,
		branchNodes: l,
		branchRegistry: u,
		children: n
	});
}, "Dialog"), Ca = "DialogTrigger", wa = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ga(function(e, t) {
	let { __scopeDialog: n, ...r } = e, i = xa(Ca, n), a = w(t, i.triggerRef);
	return /* @__PURE__ */ T.jsx(_t.button, {
		type: "button",
		"aria-haspopup": "dialog",
		"aria-expanded": i.open,
		"aria-controls": i.open ? i.contentId : void 0,
		"data-state": _o(i.open),
		...r,
		ref: a,
		onClick: x(e.onClick, i.onOpenToggle)
	});
}, "DialogTrigger")), Ta = "DialogPortal", [Ea, eo] = va(Ta, { forceMount: void 0 }), to = /* @__PURE__ */ ga((e) => {
	let { __scopeDialog: t, forceMount: n, children: r, container: i } = e, a = xa(Ta, t);
	return /* @__PURE__ */ T.jsx(Ea, {
		scope: t,
		forceMount: n,
		children: _.Children.map(r, (e) => /* @__PURE__ */ T.jsx(sr, {
			present: n || a.open,
			children: /* @__PURE__ */ T.jsx(rr, {
				asChild: !0,
				container: i,
				children: e
			})
		}))
	});
}, "DialogPortal"), no = "DialogOverlay", ro = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ga(function(e, t) {
	let n = eo(no, e.__scopeDialog), { forceMount: r = n.forceMount, ...i } = e, a = xa(no, e.__scopeDialog);
	return a.modal ? /* @__PURE__ */ T.jsx(sr, {
		present: r || a.open,
		children: /* @__PURE__ */ T.jsx(ao, {
			...i,
			ref: t
		})
	}) : null;
}, "DialogOverlay")), io = /* @__PURE__ */ nt("DialogOverlay.RemoveScroll"), ao = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ga(function(e, t) {
	let { __scopeDialog: n, ...r } = e, i = xa(no, n), a = w(t, rn());
	return /* @__PURE__ */ T.jsx(sa, {
		as: io,
		allowPinchZoom: !0,
		shards: _.useMemo(() => [i.contentRef, ...i.branchNodes.map((e) => ({ current: e }))], [i.contentRef, i.branchNodes]),
		children: /* @__PURE__ */ T.jsx(_t.div, {
			"data-state": _o(i.open),
			...r,
			ref: a,
			style: {
				pointerEvents: "auto",
				...r.style
			}
		})
	});
}, "DialogOverlayImpl")), oo = "DialogContent", so = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ga(function(e, t) {
	let n = eo(oo, e.__scopeDialog), { forceMount: r = n.forceMount, ...i } = e, a = xa(oo, e.__scopeDialog);
	return /* @__PURE__ */ T.jsx(sr, {
		present: r || a.open,
		children: a.modal ? /* @__PURE__ */ T.jsx(co, {
			...i,
			ref: t
		}) : /* @__PURE__ */ T.jsx(lo, {
			...i,
			ref: t
		})
	});
}, "DialogContent")), co = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ga(function(e, t) {
	let n = xa(oo, e.__scopeDialog), r = _.useRef(null), i = w(t, n.contentRef, r);
	return _.useEffect(() => {
		let e = r.current;
		if (e) return ma(e);
	}, []), /* @__PURE__ */ T.jsx(uo, {
		...e,
		ref: i,
		trapFocus: n.open,
		disableOutsidePointerEvents: n.open,
		onCloseAutoFocus: x(e.onCloseAutoFocus, (e) => {
			e.preventDefault(), n.triggerRef.current?.focus();
		}),
		onPointerDownOutside: x(e.onPointerDownOutside, (e) => {
			let t = e.detail.originalEvent, n = t.button === 0 && t.ctrlKey === !0;
			(t.button === 2 || n) && e.preventDefault();
		}),
		onFocusOutside: x(e.onFocusOutside, (e) => e.preventDefault())
	});
}, "DialogContentModal")), lo = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ga(function(e, t) {
	let n = xa(oo, e.__scopeDialog), r = _.useRef(!1), i = _.useRef(!1);
	return /* @__PURE__ */ T.jsx(uo, {
		...e,
		ref: t,
		trapFocus: !1,
		disableOutsidePointerEvents: !1,
		onCloseAutoFocus: (t) => {
			e.onCloseAutoFocus?.(t), t.defaultPrevented || (r.current || n.triggerRef.current?.focus(), t.preventDefault()), r.current = !1, i.current = !1;
		},
		onInteractOutside: (t) => {
			e.onInteractOutside?.(t), t.defaultPrevented || (r.current = !0, t.detail.originalEvent.type === "pointerdown" && (i.current = !0));
			let a = t.target;
			n.triggerRef.current?.contains(a) && t.preventDefault(), t.detail.originalEvent.type === "focusin" && i.current && t.preventDefault();
		}
	});
}, "DialogContentNonModal")), uo = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ga(function(e, t) {
	let { __scopeDialog: n, trapFocus: r, onOpenAutoFocus: i, onCloseAutoFocus: a, "aria-describedby": o, children: s, ...c } = e, l = xa(oo, n);
	return gr(), /* @__PURE__ */ T.jsx(gn, {
		registry: l.branchRegistry,
		children: /* @__PURE__ */ T.jsx(mn, {
			asChild: !0,
			loop: !0,
			trapped: r,
			branches: l.branchNodes,
			onMountAutoFocus: i,
			onUnmountAutoFocus: a,
			children: /* @__PURE__ */ T.jsx(nn, {
				role: "dialog",
				id: l.contentId,
				"aria-labelledby": l.titlePresent ? l.titleId : void 0,
				"aria-describedby": l.descriptionPresent ? go(o, l.descriptionId) : o,
				"data-state": _o(l.open),
				...c,
				ref: t,
				deferPointerDownOutside: !0,
				onDismiss: () => l.onOpenChange(!1),
				children: s
			})
		})
	});
}, "DialogContentImpl")), fo = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ga(function(e, t) {
	let { __scopeDialog: n, ...r } = e, i = xa("DialogTitle", n), { setTitleCount: a } = i;
	return fe(() => (a((e) => e + 1), () => a((e) => e - 1)), [a]), /* @__PURE__ */ T.jsx(_t.h2, {
		id: i.titleId,
		...r,
		ref: t
	});
}, "DialogTitle")), po = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ga(function(e, t) {
	let { __scopeDialog: n, ...r } = e, i = xa("DialogDescription", n), { setDescriptionCount: a } = i;
	return fe(() => (a((e) => e + 1), () => a((e) => e - 1)), [a]), /* @__PURE__ */ T.jsx(_t.p, {
		id: i.descriptionId,
		...r,
		ref: t
	});
}, "DialogDescription")), mo = "DialogClose", ho = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ga(function(e, t) {
	let { __scopeDialog: n, ...r } = e, i = xa(mo, n);
	return /* @__PURE__ */ T.jsx(_t.button, {
		type: "button",
		...r,
		ref: t,
		onClick: x(e.onClick, () => i.onOpenChange(!1))
	});
}, "DialogClose"));
function go(...e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of String(n).trim().split(/\s+/)) e && t.add(e);
	return t.size > 0 ? Array.from(t).join(" ") : void 0;
}
function _o(e) {
	return e ? "open" : "closed";
}
ga(go, "concatAriaDescribedby"), ga(_o, "getState");
// node_modules/lucide-react/dist/esm/shared/src/utils/toKebabCase.mjs
var vo = (e) => e?.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
// node_modules/lucide-react/dist/esm/shared/src/utils/toLucideIconData.mjs
function yo(e, t, n = []) {
	if (t == null) throw Error("[lucide]: iconNode is required when icon name is used");
	return {
		name: vo(e),
		size: 24,
		node: t,
		...n.length > 0 ? { aliases: n } : {}
	};
}
// node_modules/lucide-react/dist/esm/shared/src/utils/toCamelCase.mjs
var bo = (e) => {
	let t = "", n = !1;
	for (let r of e) r === "-" || r === "_" || r <= " " ? n = t.length > 0 : (t.length === 0 ? t += r.toLowerCase() : t += n ? r.toUpperCase() : r, n = !1);
	return t;
}, 
// node_modules/lucide-react/dist/esm/shared/src/utils/toPascalCase.mjs
xo = (e) => {
	let t = bo(e);
	return t.charAt(0).toUpperCase() + t.slice(1);
}, 
// node_modules/lucide-react/dist/esm/shared/src/utils/mergeClasses.mjs
So = (...e) => e.filter((e, t, n) => !!e && e.trim() !== "" && n.indexOf(e) === t).join(" ").trim(), 
// node_modules/lucide-react/dist/esm/shared/src/build/defaultAttributes.mjs
Co = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
};
// node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconNode.mjs
function wo(e) {
	return e != null;
}
function To(e, t = {}) {
	let n = t.attributeNames ?? {}, r = (e) => n[e] ?? e, i = e.size ?? e.width ?? Co.width, a = e.size ?? e.height ?? Co.height, o = e.aliases?.filter((e) => typeof e == "string" && e.trim() !== "").map((e) => `lucide-${e}`) ?? [], s = [...e.name ? [`lucide-${e.name}`] : [], ...o], c = t.className?.split(" ").filter(Boolean) ?? [], l = t.includeDefaultClasses === !1 ? So(...c) : So("lucide", ...s, ...c), u = t.absoluteStrokeWidth ? Number(t.strokeWidth ?? Co["stroke-width"]) * Number(e.size ?? e.width ?? Co.width) / Number(t.size ?? t.width ?? Co.width) : t.strokeWidth ?? Co["stroke-width"];
	return [
		"svg",
		{
			...Object.entries(Co).reduce((e, [t, n]) => (e[r(t)] = n, e), {}),
			..."color" in t && t.color && { [r("stroke")]: t.color },
			..."size" in t && wo(t.size) && {
				[r("width")]: t.size,
				[r("height")]: t.size
			},
			..."width" in t && wo(t.width) && { [r("width")]: t.width },
			..."height" in t && wo(t.height) && { [r("height")]: t.height },
			[r("stroke-width")]: u,
			...l && { [r("class")]: l },
			[r("viewBox")]: `0 0 ${i} ${a}`,
			...t.hasA11yProp === !1 ? { [r("aria-hidden")]: "true" } : {},
			..."attributes" in t && t.attributes
		},
		e.node.map((e) => {
			let [n, i, a] = e, o = t.nonScalingStroke ? {
				[r("vector-effect")]: "non-scaling-stroke",
				...i
			} : i;
			return a ? [
				n,
				o,
				a
			] : [n, o];
		})
	];
}
// node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconForReact.mjs
function Eo(e, t = {}) {
	return To(e, {
		...t,
		attributeNames: {
			...t.attributeNames,
			class: "className",
			"stroke-width": "strokeWidth",
			"stroke-linecap": "strokeLinecap",
			"stroke-linejoin": "strokeLinejoin",
			"vector-effect": "vectorEffect"
		}
	});
}
// node_modules/lucide-react/dist/esm/shared/src/utils/hasA11yProp.mjs
var es = (e) => {
	for (let t in e) if (t.startsWith("aria-") || t === "role" || t === "title") return !0;
	return !1;
}, 
// node_modules/lucide-react/dist/esm/context.mjs
ts = _.createContext({}), 
// node_modules/lucide-react/dist/esm/Icon.mjs
ns = _.forwardRef(({ color: e, size: t, width: n, height: r, strokeWidth: i, absoluteStrokeWidth: a, nonScalingStroke: o, className: s = "", children: c, iconNode: l = [], icon: u = {
	node: l,
	aliases: [],
	size: 24
}, ...d }, f) => {
	let { size: p = 24, strokeWidth: m = 2, absoluteStrokeWidth: h = !1, nonScalingStroke: g = !1, color: v = "currentColor", className: y = "" } = _.useContext(ts) ?? {}, b = !!c || es(d), [ee, te, x = []] = Eo(u, {
		color: e ?? v,
		width: n ?? t ?? p,
		height: r ?? t ?? p,
		strokeWidth: i ?? m,
		absoluteStrokeWidth: a ?? h,
		nonScalingStroke: o ?? g,
		className: So(y, s),
		hasA11yProp: b,
		attributes: d
	});
	return _.createElement(ee, {
		ref: f,
		...te
	}, [...x.map(([e, t]) => _.createElement(e, t)), ...Array.isArray(c) ? c : [c]]);
});
// node_modules/lucide-react/dist/esm/createLucideIcon.mjs
function M(e, t = [], n = []) {
	let r = typeof e == "string" ? yo(e, t, n) : e, i = _.forwardRef(({ className: e, ...t }, n) => _.createElement(ns, {
		ref: n,
		icon: r,
		className: e,
		...t
	}));
	return r.name && (i.displayName = xo(r.name)), i;
}
// node_modules/lucide-react/dist/esm/icons/arrow-left.mjs
var rs = {
	name: "arrow-left",
	size: 24,
	node: [["path", {
		d: "m12 19-7-7 7-7",
		key: "1l729n"
	}], ["path", {
		d: "M19 12H5",
		key: "x3x0zl"
	}]]
};
rs.node;
var is = M(rs), 
// node_modules/lucide-react/dist/esm/icons/arrow-right.mjs
as = {
	name: "arrow-right",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "m12 5 7 7-7 7",
		key: "xquz4c"
	}]]
};
as.node;
var os = M(as), 
// node_modules/lucide-react/dist/esm/icons/award.mjs
ss = {
	name: "award",
	size: 24,
	node: [["path", {
		d: "m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526",
		key: "1yiouv"
	}], ["circle", {
		cx: "12",
		cy: "8",
		r: "6",
		key: "1vp47v"
	}]]
};
ss.node;
var cs = M(ss), 
// node_modules/lucide-react/dist/esm/icons/book-open-check.mjs
ls = {
	name: "book-open-check",
	size: 24,
	node: [
		["path", {
			d: "M12 5v16",
			key: "1f6ucr"
		}],
		["path", {
			d: "m16 12 2 2 4-4",
			key: "mdajum"
		}],
		["path", {
			d: "M22 6V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2h4.001A2 2 0 0022 17v-1.344",
			key: "144kbk"
		}]
	]
};
ls.node;
var us = M(ls), 
// node_modules/lucide-react/dist/esm/icons/book-open.mjs
ds = {
	name: "book-open",
	size: 24,
	node: [["path", {
		d: "M12 5v16",
		key: "1f6ucr"
	}], ["path", {
		d: "M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z",
		key: "1fyvmf"
	}]]
};
ds.node;
var fs = M(ds), 
// node_modules/lucide-react/dist/esm/icons/building-complex.mjs
ps = {
	name: "building-complex",
	size: 24,
	node: [
		["path", {
			d: "M10 12h4",
			key: "a56b0p"
		}],
		["path", {
			d: "M10 8h4",
			key: "1sr2af"
		}],
		["path", {
			d: "M14 21v-3a2 2 0 0 0-4 0v3",
			key: "1rgiei"
		}],
		["path", {
			d: "M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2",
			key: "secmi2"
		}],
		["path", {
			d: "M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16",
			key: "16ra0t"
		}]
	],
	aliases: ["building-2"]
};
ps.node;
var ms = M(ps), 
// node_modules/lucide-react/dist/esm/icons/check.mjs
hs = {
	name: "check",
	size: 24,
	node: [["path", {
		d: "M20 6 9 17l-5-5",
		key: "1gmf2c"
	}]]
};
hs.node;
var gs = M(hs), 
// node_modules/lucide-react/dist/esm/icons/check-check.mjs
_s = {
	name: "check-check",
	size: 24,
	node: [["path", {
		d: "M18 6 7 17l-5-5",
		key: "116fxf"
	}], ["path", {
		d: "m22 10-7.5 7.5L13 16",
		key: "ke71qq"
	}]]
};
_s.node;
var vs = M(_s), 
// node_modules/lucide-react/dist/esm/icons/chevron-down.mjs
ys = {
	name: "chevron-down",
	size: 24,
	node: [["path", {
		d: "m6 9 6 6 6-6",
		key: "qrunsl"
	}]]
};
ys.node;
var bs = M(ys), 
// node_modules/lucide-react/dist/esm/icons/chevron-right.mjs
xs = {
	name: "chevron-right",
	size: 24,
	node: [["path", {
		d: "m9 18 6-6-6-6",
		key: "mthhwq"
	}]]
};
xs.node;
var Ss = M(xs), 
// node_modules/lucide-react/dist/esm/icons/circle-check.mjs
Cs = {
	name: "circle-check",
	size: 24,
	node: [["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}], ["path", {
		d: "m16 9-5.5 5.5L8 12",
		key: "xofnsj"
	}]],
	aliases: ["check-circle-2"]
};
Cs.node;
var ws = M(Cs), 
// node_modules/lucide-react/dist/esm/icons/circle-question-mark.mjs
Ts = {
	name: "circle-question-mark",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}],
		["path", {
			d: "M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3",
			key: "1u773s"
		}],
		["path", {
			d: "M12 17h.01",
			key: "p32p05"
		}]
	],
	aliases: ["help-circle", "circle-help"]
};
Ts.node;
var Es = M(Ts), 
// node_modules/lucide-react/dist/esm/icons/clock-3.mjs
ec = {
	name: "clock-3",
	size: 24,
	node: [["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}], ["path", {
		d: "M12 6v6h4",
		key: "135r8i"
	}]]
};
ec.node;
var tc = M(ec), 
// node_modules/lucide-react/dist/esm/icons/cloud.mjs
nc = {
	name: "cloud",
	size: 24,
	node: [["path", {
		d: "M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z",
		key: "p7xjir"
	}]]
};
nc.node;
var rc = M(nc), 
// node_modules/lucide-react/dist/esm/icons/download.mjs
ic = {
	name: "download",
	size: 24,
	node: [
		["path", {
			d: "M12 15V3",
			key: "m9g1x1"
		}],
		["path", {
			d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
			key: "ih7n3h"
		}],
		["path", {
			d: "m7 10 5 5 5-5",
			key: "brsn70"
		}]
	]
};
ic.node;
var ac = M(ic), 
// node_modules/lucide-react/dist/esm/icons/file-check-corner.mjs
oc = {
	name: "file-check-corner",
	size: 24,
	node: [
		["path", {
			d: "M10.5 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v6",
			key: "g5mvt7"
		}],
		["path", {
			d: "M14 2v5a1 1 0 0 0 1 1h5",
			key: "wfsgrz"
		}],
		["path", {
			d: "m14 20 2 2 4-4",
			key: "15kota"
		}]
	],
	aliases: ["file-check-2"]
};
oc.node;
var sc = M(oc), 
// node_modules/lucide-react/dist/esm/icons/file-text.mjs
cc = {
	name: "file-text",
	size: 24,
	node: [
		["path", {
			d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
			key: "1oefj6"
		}],
		["path", {
			d: "M14 2v5a1 1 0 0 0 1 1h5",
			key: "wfsgrz"
		}],
		["path", {
			d: "M10 9H8",
			key: "b1mrlr"
		}],
		["path", {
			d: "M16 13H8",
			key: "t4e002"
		}],
		["path", {
			d: "M16 17H8",
			key: "z1uh3a"
		}]
	]
};
cc.node;
var lc = M(cc), 
// node_modules/lucide-react/dist/esm/icons/folder-kanban.mjs
uc = {
	name: "folder-kanban",
	size: 24,
	node: [
		["path", {
			d: "M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z",
			key: "1fr9dc"
		}],
		["path", {
			d: "M8 10v4",
			key: "tgpxqk"
		}],
		["path", {
			d: "M12 10v2",
			key: "hh53o1"
		}],
		["path", {
			d: "M16 10v6",
			key: "1d6xys"
		}]
	]
};
uc.node;
var dc = M(uc), 
// node_modules/lucide-react/dist/esm/icons/globe.mjs
fc = {
	name: "globe",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}],
		["path", {
			d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20",
			key: "13o1zl"
		}],
		["path", {
			d: "M2 12h20",
			key: "9i4pu4"
		}]
	]
};
fc.node;
var pc = M(fc), 
// node_modules/lucide-react/dist/esm/icons/graduation-cap.mjs
mc = {
	name: "graduation-cap",
	size: 24,
	node: [
		["path", {
			d: "M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z",
			key: "j76jl0"
		}],
		["path", {
			d: "M22 10v6",
			key: "1lu8f3"
		}],
		["path", {
			d: "M6 12.5V16a6 3 0 0 0 12 0v-3.5",
			key: "1r8lef"
		}]
	]
};
mc.node;
var hc = M(mc), 
// node_modules/lucide-react/dist/esm/icons/layers.mjs
gc = {
	name: "layers",
	size: 24,
	node: [
		["path", {
			d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",
			key: "zw3jo"
		}],
		["path", {
			d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",
			key: "1wduqc"
		}],
		["path", {
			d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",
			key: "kqbvx6"
		}]
	],
	aliases: ["layers-3"]
};
gc.node;
var _c = M(gc), 
// node_modules/lucide-react/dist/esm/icons/layout-grid.mjs
vc = {
	name: "layout-grid",
	size: 24,
	node: [
		["rect", {
			width: "7",
			height: "7",
			x: "3",
			y: "3",
			rx: "1",
			key: "1g98yp"
		}],
		["rect", {
			width: "7",
			height: "7",
			x: "14",
			y: "3",
			rx: "1",
			key: "6d4xhi"
		}],
		["rect", {
			width: "7",
			height: "7",
			x: "14",
			y: "14",
			rx: "1",
			key: "nxv5o0"
		}],
		["rect", {
			width: "7",
			height: "7",
			x: "3",
			y: "14",
			rx: "1",
			key: "1bb6yr"
		}]
	]
};
vc.node;
var yc = M(vc), 
// node_modules/lucide-react/dist/esm/icons/library.mjs
bc = {
	name: "library",
	size: 24,
	node: [
		["path", {
			d: "m16 6 4 14",
			key: "ji33uf"
		}],
		["path", {
			d: "M12 6v14",
			key: "1n7gus"
		}],
		["path", {
			d: "M8 8v12",
			key: "1gg7y9"
		}],
		["path", {
			d: "M4 4v16",
			key: "6qkkli"
		}]
	]
};
bc.node;
var xc = M(bc), 
// node_modules/lucide-react/dist/esm/icons/lightbulb.mjs
Sc = {
	name: "lightbulb",
	size: 24,
	node: [
		["path", {
			d: "M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5",
			key: "1gvzjb"
		}],
		["path", {
			d: "M9 18h6",
			key: "x1upvd"
		}],
		["path", {
			d: "M10 22h4",
			key: "ceow96"
		}]
	]
};
Sc.node;
var Cc = M(Sc), 
// node_modules/lucide-react/dist/esm/icons/list-ordered.mjs
wc = {
	name: "list-ordered",
	size: 24,
	node: [
		["path", {
			d: "M11 5h10",
			key: "1cz7ny"
		}],
		["path", {
			d: "M11 12h10",
			key: "1438ji"
		}],
		["path", {
			d: "M11 19h10",
			key: "11t30w"
		}],
		["path", {
			d: "M4 4h1v5",
			key: "10yrso"
		}],
		["path", {
			d: "M4 9h2",
			key: "r1h2o0"
		}],
		["path", {
			d: "M6.5 20H3.4c0-1 2.6-1.925 2.6-3.5a1.5 1.5 0 0 0-2.6-1.02",
			key: "xtkcd5"
		}]
	]
};
wc.node;
var Tc = M(wc), 
// node_modules/lucide-react/dist/esm/icons/loader-circle.mjs
Ec = {
	name: "loader-circle",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-6.219-8.56",
		key: "13zald"
	}]],
	aliases: ["loader-2"]
};
Ec.node;
var el = M(Ec), 
// node_modules/lucide-react/dist/esm/icons/log-in.mjs
tl = {
	name: "log-in",
	size: 24,
	node: [
		["path", {
			d: "m10 17 5-5-5-5",
			key: "1bsop3"
		}],
		["path", {
			d: "M15 12H3",
			key: "6jk70r"
		}],
		["path", {
			d: "M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4",
			key: "u53s6r"
		}]
	]
};
tl.node;
var nl = M(tl), 
// node_modules/lucide-react/dist/esm/icons/log-out.mjs
rl = {
	name: "log-out",
	size: 24,
	node: [
		["path", {
			d: "m16 17 5-5-5-5",
			key: "1bji2h"
		}],
		["path", {
			d: "M21 12H9",
			key: "dn1m92"
		}],
		["path", {
			d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4",
			key: "1uf3rs"
		}]
	]
};
rl.node;
var il = M(rl), 
// node_modules/lucide-react/dist/esm/icons/mail.mjs
al = {
	name: "mail",
	size: 24,
	node: [["path", {
		d: "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7",
		key: "132q7q"
	}], ["rect", {
		x: "2",
		y: "4",
		width: "20",
		height: "16",
		rx: "2",
		key: "izxlao"
	}]]
};
al.node;
var ol = M(al), 
// node_modules/lucide-react/dist/esm/icons/menu.mjs
sl = {
	name: "menu",
	size: 24,
	node: [
		["path", {
			d: "M4 5h16",
			key: "1tepv9"
		}],
		["path", {
			d: "M4 12h16",
			key: "1lakjw"
		}],
		["path", {
			d: "M4 19h16",
			key: "1djgab"
		}]
	]
};
sl.node;
var cl = M(sl), 
// node_modules/lucide-react/dist/esm/icons/message-circle.mjs
ll = {
	name: "message-circle",
	size: 24,
	node: [["path", {
		d: "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719",
		key: "1sd12s"
	}]]
};
ll.node;
var ul = M(ll), 
// node_modules/lucide-react/dist/esm/icons/moon.mjs
dl = {
	name: "moon",
	size: 24,
	node: [["path", {
		d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
		key: "kfwtm"
	}]]
};
dl.node;
var fl = M(dl), 
// node_modules/lucide-react/dist/esm/icons/palette.mjs
pl = {
	name: "palette",
	size: 24,
	node: [
		["path", {
			d: "M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z",
			key: "e79jfc"
		}],
		["circle", {
			cx: "13.5",
			cy: "6.5",
			r: ".5",
			fill: "currentColor",
			key: "1okk4w"
		}],
		["circle", {
			cx: "17.5",
			cy: "10.5",
			r: ".5",
			fill: "currentColor",
			key: "f64h9f"
		}],
		["circle", {
			cx: "6.5",
			cy: "12.5",
			r: ".5",
			fill: "currentColor",
			key: "qy21gx"
		}],
		["circle", {
			cx: "8.5",
			cy: "7.5",
			r: ".5",
			fill: "currentColor",
			key: "fotxhn"
		}]
	]
};
pl.node;
var ml = M(pl), 
// node_modules/lucide-react/dist/esm/icons/panel-left-close.mjs
hl = {
	name: "panel-left-close",
	size: 24,
	node: [
		["rect", {
			width: "18",
			height: "18",
			x: "3",
			y: "3",
			rx: "2",
			key: "afitv7"
		}],
		["path", {
			d: "M9 3v18",
			key: "fh3hqa"
		}],
		["path", {
			d: "m16 15-3-3 3-3",
			key: "14y99z"
		}]
	],
	aliases: ["sidebar-close"]
};
hl.node;
var gl = M(hl), 
// node_modules/lucide-react/dist/esm/icons/panel-left-open.mjs
_l = {
	name: "panel-left-open",
	size: 24,
	node: [
		["rect", {
			width: "18",
			height: "18",
			x: "3",
			y: "3",
			rx: "2",
			key: "afitv7"
		}],
		["path", {
			d: "M9 3v18",
			key: "fh3hqa"
		}],
		["path", {
			d: "m14 9 3 3-3 3",
			key: "8010ee"
		}]
	],
	aliases: ["sidebar-open"]
};
_l.node;
var vl = M(_l), 
// node_modules/lucide-react/dist/esm/icons/paperclip.mjs
yl = {
	name: "paperclip",
	size: 24,
	node: [["path", {
		d: "m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551",
		key: "1miecu"
	}]]
};
yl.node;
var bl = M(yl), 
// node_modules/lucide-react/dist/esm/icons/pencil-line.mjs
xl = {
	name: "pencil-line",
	size: 24,
	node: [
		["path", {
			d: "M13 21h8",
			key: "1jsn5i"
		}],
		["path", {
			d: "m15 5 4 4",
			key: "1mk7zo"
		}],
		["path", {
			d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
			key: "1a8usu"
		}]
	]
};
xl.node;
var Sl = M(xl), 
// node_modules/lucide-react/dist/esm/icons/plus.mjs
Cl = {
	name: "plus",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "M12 5v14",
		key: "s699le"
	}]]
};
Cl.node;
var wl = M(Cl), 
// node_modules/lucide-react/dist/esm/icons/settings-2.mjs
Tl = {
	name: "settings-2",
	size: 24,
	node: [
		["path", {
			d: "M14 17H5",
			key: "gfn3mx"
		}],
		["path", {
			d: "M19 7h-9",
			key: "6i9tg"
		}],
		["circle", {
			cx: "17",
			cy: "17",
			r: "3",
			key: "18b49y"
		}],
		["circle", {
			cx: "7",
			cy: "7",
			r: "3",
			key: "dfmy0x"
		}]
	]
};
Tl.node;
var El = M(Tl), 
// node_modules/lucide-react/dist/esm/icons/shield.mjs
eu = {
	name: "shield",
	size: 24,
	node: [["path", {
		d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
		key: "oel41y"
	}]]
};
eu.node;
var tu = M(eu), 
// node_modules/lucide-react/dist/esm/icons/sigma.mjs
nu = {
	name: "sigma",
	size: 24,
	node: [["path", {
		d: "M18 7V5a1 1 0 0 0-1-1H6.5a.5.5 0 0 0-.4.8l4.5 6a2 2 0 0 1 0 2.4l-4.5 6a.5.5 0 0 0 .4.8H17a1 1 0 0 0 1-1v-2",
		key: "wuwx1p"
	}]]
};
nu.node;
var ru = M(nu), 
// node_modules/lucide-react/dist/esm/icons/sliders-horizontal.mjs
N = {
	name: "sliders-horizontal",
	size: 24,
	node: [
		["path", {
			d: "M10 5H3",
			key: "1qgfaw"
		}],
		["path", {
			d: "M12 19H3",
			key: "yhmn1j"
		}],
		["path", {
			d: "M14 3v4",
			key: "1sua03"
		}],
		["path", {
			d: "M16 17v4",
			key: "1q0r14"
		}],
		["path", {
			d: "M21 12h-9",
			key: "1o4lsq"
		}],
		["path", {
			d: "M21 19h-5",
			key: "1rlt1p"
		}],
		["path", {
			d: "M21 5h-7",
			key: "1oszz2"
		}],
		["path", {
			d: "M8 10v4",
			key: "tgpxqk"
		}],
		["path", {
			d: "M8 12H3",
			key: "a7s4jb"
		}]
	]
};
N.node;
var P = M(N), 
// node_modules/lucide-react/dist/esm/icons/sparkles.mjs
iu = {
	name: "sparkles",
	size: 24,
	node: [
		["path", {
			d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",
			key: "1s2grr"
		}],
		["path", {
			d: "M20 2v4",
			key: "1rf3ol"
		}],
		["path", {
			d: "M22 4h-4",
			key: "gwowj6"
		}],
		["circle", {
			cx: "4",
			cy: "20",
			r: "2",
			key: "6kqj1y"
		}]
	],
	aliases: ["stars"]
};
iu.node;
var au = M(iu), 
// node_modules/lucide-react/dist/esm/icons/sprout.mjs
ou = {
	name: "sprout",
	size: 24,
	node: [
		["path", {
			d: "M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3",
			key: "139s4v"
		}],
		["path", {
			d: "M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4",
			key: "1dlkgp"
		}],
		["path", {
			d: "M5 21h14",
			key: "11awu3"
		}]
	]
};
ou.node;
var su = M(ou), 
// node_modules/lucide-react/dist/esm/icons/sun.mjs
cu = {
	name: "sun",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "4",
			key: "4exip2"
		}],
		["path", {
			d: "M12 2v2",
			key: "tus03m"
		}],
		["path", {
			d: "M12 20v2",
			key: "1lh1kg"
		}],
		["path", {
			d: "m4.93 4.93 1.41 1.41",
			key: "149t6j"
		}],
		["path", {
			d: "m17.66 17.66 1.41 1.41",
			key: "ptbguv"
		}],
		["path", {
			d: "M2 12h2",
			key: "1t8f8n"
		}],
		["path", {
			d: "M20 12h2",
			key: "1q8mjw"
		}],
		["path", {
			d: "m6.34 17.66-1.41 1.41",
			key: "1m8zz5"
		}],
		["path", {
			d: "m19.07 4.93-1.41 1.41",
			key: "1shlcs"
		}]
	]
};
cu.node;
var lu = M(cu), 
// node_modules/lucide-react/dist/esm/icons/text-align-center.mjs
uu = {
	name: "text-align-center",
	size: 24,
	node: [
		["path", {
			d: "M21 5H3",
			key: "1fi0y6"
		}],
		["path", {
			d: "M17 12H7",
			key: "16if0g"
		}],
		["path", {
			d: "M19 19H5",
			key: "vjpgq2"
		}]
	],
	aliases: ["align-center"]
};
uu.node;
var du = M(uu), 
// node_modules/lucide-react/dist/esm/icons/text-align-end.mjs
fu = {
	name: "text-align-end",
	size: 24,
	node: [
		["path", {
			d: "M21 5H3",
			key: "1fi0y6"
		}],
		["path", {
			d: "M21 12H9",
			key: "dn1m92"
		}],
		["path", {
			d: "M21 19H7",
			key: "4cu937"
		}]
	],
	aliases: ["align-right"]
};
fu.node;
var pu = M(fu), 
// node_modules/lucide-react/dist/esm/icons/text-align-justify.mjs
mu = {
	name: "text-align-justify",
	size: 24,
	node: [
		["path", {
			d: "M3 5h18",
			key: "1u36vt"
		}],
		["path", {
			d: "M3 12h18",
			key: "1i2n21"
		}],
		["path", {
			d: "M3 19h18",
			key: "awlh7x"
		}]
	],
	aliases: ["align-justify"]
};
mu.node;
var hu = M(mu), 
// node_modules/lucide-react/dist/esm/icons/text-align-start.mjs
gu = {
	name: "text-align-start",
	size: 24,
	node: [
		["path", {
			d: "M21 5H3",
			key: "1fi0y6"
		}],
		["path", {
			d: "M15 12H3",
			key: "6jk70r"
		}],
		["path", {
			d: "M17 19H3",
			key: "z6ezky"
		}]
	],
	aliases: ["text", "align-left"]
};
gu.node;
var _u = M(gu), 
// node_modules/lucide-react/dist/esm/icons/trash.mjs
vu = {
	name: "trash",
	size: 24,
	node: [
		["path", {
			d: "M10 11v6",
			key: "nco0om"
		}],
		["path", {
			d: "M14 11v6",
			key: "outv1u"
		}],
		["path", {
			d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6",
			key: "miytrc"
		}],
		["path", {
			d: "M3 6h18",
			key: "d0wm0j"
		}],
		["path", {
			d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
			key: "e791ji"
		}]
	],
	aliases: ["trash-2"]
};
vu.node;
var yu = M(vu), 
// node_modules/lucide-react/dist/esm/icons/triangle-alert.mjs
bu = {
	name: "triangle-alert",
	size: 24,
	node: [
		["path", {
			d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
			key: "wmoenq"
		}],
		["path", {
			d: "M12 9v4",
			key: "juzpu7"
		}],
		["path", {
			d: "M12 17h.01",
			key: "p32p05"
		}]
	],
	aliases: ["alert-triangle"]
};
bu.node;
var xu = M(bu), 
// node_modules/lucide-react/dist/esm/icons/user.mjs
Su = {
	name: "user",
	size: 24,
	node: [["path", {
		d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2",
		key: "975kel"
	}], ["circle", {
		cx: "12",
		cy: "7",
		r: "4",
		key: "17ys0d"
	}]]
};
Su.node;
var Cu = M(Su), 
// node_modules/lucide-react/dist/esm/icons/users.mjs
wu = {
	name: "users",
	size: 24,
	node: [
		["path", {
			d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
			key: "1yyitq"
		}],
		["path", {
			d: "M16 3.128a4 4 0 0 1 0 7.744",
			key: "16gr8j"
		}],
		["path", {
			d: "M22 21v-2a4 4 0 0 0-3-3.87",
			key: "kshegd"
		}],
		["circle", {
			cx: "9",
			cy: "7",
			r: "4",
			key: "nufk8"
		}]
	]
};
wu.node;
var Tu = M(wu), 
// node_modules/lucide-react/dist/esm/icons/wand-sparkles.mjs
Eu = {
	name: "wand-sparkles",
	size: 24,
	node: [
		["path", {
			d: "m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72",
			key: "ul74o6"
		}],
		["path", {
			d: "m14 7 3 3",
			key: "1r5n42"
		}],
		["path", {
			d: "M5 6v4",
			key: "ilb8ba"
		}],
		["path", {
			d: "M19 14v4",
			key: "blhpug"
		}],
		["path", {
			d: "M10 2v2",
			key: "7u0qdc"
		}],
		["path", {
			d: "M7 8H3",
			key: "zfb6yr"
		}],
		["path", {
			d: "M21 16h-4",
			key: "1cnmox"
		}],
		["path", {
			d: "M11 3H9",
			key: "1obp7u"
		}]
	],
	aliases: ["wand-2"]
};
Eu.node;
var ed = M(Eu), 
// node_modules/lucide-react/dist/esm/icons/x.mjs
td = {
	name: "x",
	size: 24,
	node: [["path", {
		d: "M18 6 6 18",
		key: "1bl5f8"
	}], ["path", {
		d: "m6 6 12 12",
		key: "d8bk6v"
	}]]
};
td.node;
var nd = M(td);
// react-ui/src/WorkspaceNavigation.tsx
function F({ name: e, size: t = 19 }) {
	return e === "nueva-sesion" ? /* @__PURE__ */ T.jsx(wl, {
		size: t,
		"aria-hidden": "true"
	}) : e === "mi-espacio" ? /* @__PURE__ */ T.jsx(yc, {
		size: t,
		"aria-hidden": "true"
	}) : e === "unidades-experiencias" ? /* @__PURE__ */ T.jsx(dc, {
		size: t,
		"aria-hidden": "true"
	}) : e === "mi-biblioteca" ? /* @__PURE__ */ T.jsx(xc, {
		size: t,
		"aria-hidden": "true"
	}) : /* @__PURE__ */ T.jsx(yc, {
		size: t,
		"aria-hidden": "true"
	});
}
function rd({ bridge: e, state: t }) {
	let [n, r] = v.useState(!1), [i, a] = v.useState(!1), o = v.useRef(null), [s, c] = v.useState(null), l = t.view === "legacy" && ["advanced", "document"].includes(t.legacyDestination), u = t.view !== "legacy" || t.legacyDestination !== "landing", d = t.view === "planning" ? "planning" : t.view === "wizard" ? "create" : t.legacyDestination === "library" || location.hash === "#/sessions" ? "library" : t.legacyDestination === "home" ? "home" : "document";
	v.useLayoutEffect(() => (u ? document.body.dataset.workspaceNav = i ? "collapsed" : "expanded" : delete document.body.dataset.workspaceNav, () => {
		delete document.body.dataset.workspaceNav;
	}), [u, i]), v.useLayoutEffect(() => {
		let e = document.getElementById("workflow-controls"), t = n ? s : o.current;
		if (!l || !e || !t || !e.parentElement) return;
		let i = e.parentElement, a = e.nextSibling, c = () => r(!1);
		return t.appendChild(e), n && e.addEventListener("click", c), () => {
			e.removeEventListener("click", c), i.insertBefore(e, a?.parentNode === i ? a : null);
		};
	}, [
		l,
		n,
		s
	]);
	async function f(e) {
		r(!1), await new Promise((e) => requestAnimationFrame(e)), e();
	}
	let p = /* @__PURE__ */ T.jsxs(T.Fragment, { children: [
		/* @__PURE__ */ T.jsxs("div", {
			className: "sl-brand",
			children: [/* @__PURE__ */ T.jsx("span", {
				className: "sl-brand-symbol",
				children: /* @__PURE__ */ T.jsx("img", {
					className: "sl-brand-logo",
					src: "assets/favicon.svg",
					alt: "",
					width: "40",
					height: "40"
				})
			}), /* @__PURE__ */ T.jsxs("span", {
				className: "workspace-nav-copy",
				children: ["Space Lab", /* @__PURE__ */ T.jsx("small", { children: "Sesiones educativas" })]
			})]
		}),
		/* @__PURE__ */ T.jsxs("button", {
			type: "button",
			className: "sl-create-button",
			title: "Nueva sesión",
			"aria-label": "Nueva sesión",
			"aria-current": d === "create" ? "page" : void 0,
			onClick: () => void f(async () => {
				await e.newSession() && e.setField("duracion", "90 min");
			}),
			children: [/* @__PURE__ */ T.jsx(F, {
				name: "nueva-sesion",
				size: 19
			}), /* @__PURE__ */ T.jsx("span", {
				className: "workspace-nav-copy",
				children: "Nueva sesión"
			})]
		}),
		/* @__PURE__ */ T.jsxs("nav", {
			"aria-label": "Navegación principal",
			className: "sl-nav",
			children: [[
				{
					id: "home",
					label: "Mi espacio",
					icon: "mi-espacio",
					action: () => e.showLegacy("home")
				},
				{
					id: "planning",
					label: "Unidades y experiencias",
					icon: "unidades-experiencias",
					action: () => e.openPlanning()
				},
				{
					id: "library",
					label: "Mi biblioteca",
					icon: "mi-biblioteca",
					action: () => e.showLegacy("library")
				}
			].map(({ id: e, label: t, icon: n, action: r }) => /* @__PURE__ */ T.jsxs("button", {
				type: "button",
				title: t,
				"aria-label": t,
				className: d === e ? "active" : void 0,
				"aria-current": d === e ? "page" : void 0,
				onClick: () => void f(r),
				children: [
					/* @__PURE__ */ T.jsx(F, {
						name: n,
						size: 19
					}),
					/* @__PURE__ */ T.jsx("span", {
						className: "workspace-nav-copy",
						children: t
					}),
					d === e && /* @__PURE__ */ T.jsx("span", { className: "sl-nav-dot" })
				]
			}, e)), t.account.isAdmin && /* @__PURE__ */ T.jsxs("a", {
				href: "admin.html",
				className: "workspace-admin-link",
				title: "Panel Admin",
				"aria-label": "Panel Admin",
				children: [/* @__PURE__ */ T.jsx(tu, {
					size: 19,
					"aria-hidden": "true"
				}), /* @__PURE__ */ T.jsx("span", {
					className: "workspace-nav-copy",
					children: "Panel Admin"
				})]
			})]
		})
	] }), m = /* @__PURE__ */ T.jsxs("button", {
		type: "button",
		className: "workspace-assistant-link",
		"aria-label": "Volver al asistente",
		title: "Volver al asistente",
		onClick: () => void f(() => e.prepare()),
		children: [/* @__PURE__ */ T.jsx(is, {
			size: 18,
			"aria-hidden": "true"
		}), /* @__PURE__ */ T.jsx("span", {
			className: "workspace-nav-copy",
			children: "Volver al asistente"
		})]
	});
	return /* @__PURE__ */ T.jsxs("div", {
		className: "workspace-navigation",
		hidden: !u,
		children: [/* @__PURE__ */ T.jsxs("aside", {
			className: `sl-sidebar workspace-sidebar${i ? " is-collapsed" : ""}`,
			"aria-label": "Tu espacio docente",
			children: [
				p,
				l && /* @__PURE__ */ T.jsxs("div", {
					className: "workspace-editor-nav",
					children: [m, /* @__PURE__ */ T.jsx("div", {
						ref: o,
						className: "workspace-editor-sections"
					})]
				}),
				/* @__PURE__ */ T.jsxs("button", {
					type: "button",
					className: "workspace-collapse",
					"aria-label": i ? "Expandir barra lateral" : "Contraer barra lateral",
					"aria-expanded": !i,
					onClick: () => a((e) => !e),
					children: [i ? /* @__PURE__ */ T.jsx(vl, { size: 18 }) : /* @__PURE__ */ T.jsx(gl, { size: 18 }), /* @__PURE__ */ T.jsx("span", {
						className: "workspace-nav-copy",
						children: "Contraer menú"
					})]
				})
			]
		}), /* @__PURE__ */ T.jsxs(Sa, {
			open: n && u,
			onOpenChange: r,
			children: [/* @__PURE__ */ T.jsx(wa, {
				asChild: !0,
				children: /* @__PURE__ */ T.jsx("button", {
					className: "workspace-mobile-trigger sl-icon-button",
					type: "button",
					"aria-label": "Abrir navegación",
					children: /* @__PURE__ */ T.jsx(cl, { size: 22 })
				})
			}), /* @__PURE__ */ T.jsxs(to, {
				container: document.getElementById("react-preview-root"),
				children: [/* @__PURE__ */ T.jsx(ro, { className: "sl-dialog-overlay" }), /* @__PURE__ */ T.jsxs(so, {
					className: "sl-mobile-drawer",
					onCloseAutoFocus: (e) => {
						document.activeElement?.closest("#planning-dialog,#confirm-dialog,#auth-modal") && e.preventDefault();
					},
					children: [
						/* @__PURE__ */ T.jsx(fo, {
							className: "sl-sr-only",
							children: "Navegación de Space Lab"
						}),
						/* @__PURE__ */ T.jsx(po, {
							className: "sl-sr-only",
							children: "Accede a tu espacio y a las secciones de la sesión."
						}),
						/* @__PURE__ */ T.jsx(ho, {
							className: "sl-drawer-close",
							"aria-label": "Cerrar navegación",
							children: /* @__PURE__ */ T.jsx(nd, { size: 22 })
						}),
						p,
						l && /* @__PURE__ */ T.jsxs("div", {
							className: "workspace-editor-nav",
							children: [m, /* @__PURE__ */ T.jsx("div", {
								ref: c,
								className: "workspace-editor-sections"
							})]
						})
					]
				})]
			})]
		})]
	});
}
// node_modules/@radix-ui/react-collection/dist/index.mjs
var id = Object.defineProperty, ad = (e, t) => id(e, "name", {
	value: t,
	configurable: !0
});
ad(// @__NO_SIDE_EFFECTS__
function(e) {
	let t = e + "CollectionProvider", [n, r] = /* @__PURE__ */ ue(t), [i, a] = n(t, {
		collectionRef: { current: null },
		itemMap: /* @__PURE__ */ new Map()
	}), o = /* @__PURE__ */ ad((e) => {
		let { scope: t, children: n } = e, r = _.useRef(null), a = _.useRef(/* @__PURE__ */ new Map()).current;
		return /* @__PURE__ */ T.jsx(i, {
			scope: t,
			itemMap: a,
			collectionRef: r,
			children: n
		});
	}, "CollectionProvider");
	o.displayName = t;
	let s = e + "CollectionSlot", c = /* @__PURE__ */ nt(s), l = _.forwardRef((e, t) => {
		let { scope: n, children: r } = e, i = w(t, a(s, n).collectionRef);
		return /* @__PURE__ */ T.jsx(c, {
			ref: i,
			children: r
		});
	});
	l.displayName = s;
	let u = e + "CollectionItemSlot", d = "data-radix-collection-item", f = /* @__PURE__ */ nt(u), p = _.forwardRef((e, t) => {
		let { scope: n, children: r, ...i } = e, o = _.useRef(null), s = w(t, o), c = a(u, n);
		return _.useEffect(() => (c.itemMap.set(o, {
			ref: o,
			...i
		}), () => void c.itemMap.delete(o))), /* @__PURE__ */ T.jsx(f, {
			[d]: "",
			ref: s,
			children: r
		});
	});
	function m(t) {
		let n = a(e + "CollectionConsumer", t);
		return _.useCallback(() => {
			let e = n.collectionRef.current;
			if (!e) return [];
			let t = Array.from(e.querySelectorAll(`[${d}]`));
			return Array.from(n.itemMap.values()).sort((e, n) => t.indexOf(e.ref.current) - t.indexOf(n.ref.current));
		}, [n.collectionRef, n.itemMap]);
	}
	return p.displayName = u, ad(m, "useCollection"), [
		{
			Provider: o,
			Slot: l,
			ItemSlot: p
		},
		m,
		r
	];
}, "createCollection");
var od = /* @__PURE__ */ new WeakMap(), sd = class e extends Map {
	static {
		ad(this, "OrderedDict");
	}
	#e;
	constructor(e) {
		super(e), this.#e = [...super.keys()], od.set(this, !0);
	}
	set(e, t) {
		return od.get(this) && !this.has(e) && this.#e.push(e), super.set(e, t), this;
	}
	insert(e, t, n) {
		let r = this.has(t), i = r ? this.size : this.size + 1, a = ud(e), o = a >= 0 ? Math.min(a, i - 1) : Math.max(i + a, 0);
		if (r ? this.#e.indexOf(t) === o : o === this.size) return this.set(t, n), this;
		let s = this.#e.filter((e) => e !== t);
		s.splice(o, 0, t);
		let c = s.map((e) => [e, e === t ? n : this.get(e)]);
		this.clear();
		for (let [e, t] of c) this.set(e, t);
		return this;
	}
	with(t, n, r) {
		let i = new e(this);
		return i.insert(t, n, r), i;
	}
	before(e) {
		let t = this.#e.indexOf(e) - 1;
		if (!(t < 0)) return this.entryAt(t);
	}
	setBefore(e, t, n) {
		let r = this.#e.indexOf(e);
		if (r === -1) return this;
		let i = this.#e.indexOf(t), a = i !== -1 && i < r ? r - 1 : r;
		return this.insert(a, t, n);
	}
	after(e) {
		let t = this.#e.indexOf(e);
		if ((t = t === -1 || t === this.size - 1 ? -1 : t + 1) !== -1) return this.entryAt(t);
	}
	setAfter(e, t, n) {
		let r = this.#e.indexOf(e);
		if (r === -1) return this;
		let i = this.#e.indexOf(t), a = i !== -1 && i <= r ? r : r + 1;
		return this.insert(a, t, n);
	}
	first() {
		return this.entryAt(0);
	}
	last() {
		return this.entryAt(-1);
	}
	clear() {
		return this.#e = [], super.clear();
	}
	delete(e) {
		let t = super.delete(e);
		return t && this.#e.splice(this.#e.indexOf(e), 1), t;
	}
	deleteAt(e) {
		let t = this.keyAt(e);
		return t !== void 0 && this.delete(t);
	}
	at(e) {
		let t = cd(this.#e, e);
		if (t !== void 0) return this.get(t);
	}
	entryAt(e) {
		let t = cd(this.#e, e);
		if (t !== void 0) return [t, this.get(t)];
	}
	indexOf(e) {
		return this.#e.indexOf(e);
	}
	keyAt(e) {
		return cd(this.#e, e);
	}
	from(e, t) {
		let n = this.indexOf(e);
		if (n === -1) return;
		let r = n + t;
		return r < 0 && (r = 0), r >= this.size && (r = this.size - 1), this.at(r);
	}
	keyFrom(e, t) {
		let n = this.indexOf(e);
		if (n === -1) return;
		let r = n + t;
		return r < 0 && (r = 0), r >= this.size && (r = this.size - 1), this.keyAt(r);
	}
	find(e, t) {
		let n = 0;
		for (let r of this) {
			if (Reflect.apply(e, t, [
				r,
				n,
				this
			])) return r;
			n++;
		}
	}
	findIndex(e, t) {
		let n = 0;
		for (let r of this) {
			if (Reflect.apply(e, t, [
				r,
				n,
				this
			])) return n;
			n++;
		}
		return -1;
	}
	filter(t, n) {
		let r = [], i = 0;
		for (let e of this) Reflect.apply(t, n, [
			e,
			i,
			this
		]) && r.push(e), i++;
		return new e(r);
	}
	map(t, n) {
		let r = [], i = 0;
		for (let e of this) r.push([e[0], Reflect.apply(t, n, [
			e,
			i,
			this
		])]), i++;
		return new e(r);
	}
	reduce(...e) {
		let [t, n] = e, r = e.length > 1;
		if (!r && this.size === 0) throw TypeError("Reduce of empty OrderedDict with no initial value");
		let i = 0, a = n;
		for (let e of this) a = i === 0 && !r ? e : Reflect.apply(t, this, [
			a,
			e,
			i,
			this
		]), i++;
		return a;
	}
	reduceRight(...e) {
		let [t, n] = e, r = e.length > 1;
		if (!r && this.size === 0) throw TypeError("Reduce of empty OrderedDict with no initial value");
		let i = n;
		for (let e = this.size - 1; e >= 0; e--) {
			let n = this.entryAt(e);
			i = e === this.size - 1 && !r ? n : Reflect.apply(t, this, [
				i,
				n,
				e,
				this
			]);
		}
		return i;
	}
	sort(e) {
		if (typeof e != "function") throw TypeError("OrderedDict.sort requires a compare function");
		let t = [...this.entries()].sort(e);
		this.clear();
		for (let [e, n] of t) this.set(e, n);
		return this;
	}
	toSorted(t) {
		if (typeof t != "function") throw TypeError("OrderedDict.toSorted requires a compare function");
		let n = [...this.entries()].sort(t);
		return new e(n);
	}
	toReversed() {
		let t = new e();
		for (let e = this.size - 1; e >= 0; e--) {
			let n = this.keyAt(e), r = this.get(n);
			t.set(n, r);
		}
		return t;
	}
	toSpliced(...t) {
		let n = [...this.entries()];
		return n.splice(...t), new e(n);
	}
	slice(t, n) {
		let r = new e();
		for (let e of this.#e.slice(t, n)) r.set(e, this.get(e));
		return r;
	}
	every(e, t) {
		let n = 0;
		for (let r of this) {
			if (!Reflect.apply(e, t, [
				r,
				n,
				this
			])) return !1;
			n++;
		}
		return !0;
	}
	some(e, t) {
		let n = 0;
		for (let r of this) {
			if (Reflect.apply(e, t, [
				r,
				n,
				this
			])) return !0;
			n++;
		}
		return !1;
	}
};
function cd(e, t) {
	if ("at" in Array.prototype) return Array.prototype.at.call(e, t);
	let n = ld(e, t);
	return n === -1 ? void 0 : e[n];
}
function ld(e, t) {
	let n = e.length, r = ud(t), i = r >= 0 ? r : n + r;
	return i < 0 || i >= n ? -1 : i;
}
function ud(e) {
	return e !== e || e === 0 ? 0 : Math.trunc(e);
}
// @__NO_SIDE_EFFECTS__
function dd(e) {
	let t = e + "CollectionProvider", [n, r] = /* @__PURE__ */ ue(t), [i, a] = n(t);
	i.displayName = e + "CollectionStableContextProvider";
	let [o, s] = n(t);
	o.displayName = e + "CollectionStatefulContextProvider";
	let c = /* @__PURE__ */ ad(({ state: e, ...t }) => e ? /* @__PURE__ */ T.jsx(u, {
		...t,
		state: e
	}) : /* @__PURE__ */ T.jsx(l, { ...t }), "CollectionProvider");
	c.displayName = t;
	let l = /* @__PURE__ */ ad((e) => {
		let t = v();
		return /* @__PURE__ */ T.jsx(u, {
			...e,
			state: t
		});
	}, "CollectionInit");
	l.displayName = e + "CollectionInit";
	let u = /* @__PURE__ */ ad((e) => {
		let { scope: t, children: n, state: r } = e, a = _.useRef(null), [s, c] = _.useState(null), l = w(a, c), [u, d] = r, f = _.useRef(new sd()), p = _.useCallback(() => {
			let e = f.current;
			return md(e) || e.sort(hd), e;
		}, []);
		return _.useEffect(() => {
			if (!s) return;
			let e = gd(() => {
				d((e) => {
					let t = e.toSorted(hd);
					return t.some(([t], n) => e.keyAt(n) !== t) ? t : e;
				});
			});
			return e.observe(s, {
				childList: !0,
				subtree: !0
			}), () => {
				e.disconnect();
			};
		}, [s, d]), /* @__PURE__ */ T.jsx(i, {
			scope: t,
			collectionElementRef: l,
			collectionElementRefObject: a,
			getCollection: p,
			setCollection: d,
			registryRef: f,
			children: /* @__PURE__ */ T.jsx(o, {
				scope: t,
				collectionElement: s,
				collection: u,
				children: n
			})
		});
	}, "CollectionProviderImpl");
	u.displayName = e + "CollectionProviderImpl";
	let d = e + "CollectionSlot", f = /* @__PURE__ */ nt(d), p = _.forwardRef((e, t) => {
		let { scope: n, children: r } = e, i = w(t, a(d, n).collectionElementRef);
		return /* @__PURE__ */ T.jsx(f, {
			ref: i,
			children: r
		});
	});
	p.displayName = d;
	let m = e + "CollectionItemSlot", h = /* @__PURE__ */ nt(m), g = _.forwardRef((e, t) => {
		let { scope: n, children: r, ...i } = e, o = _.useRef(null), { setCollection: s, registryRef: c } = a(m, n), l = _.useRef(i);
		fd(l.current, i) || (l.current = i);
		let u = l.current, d = w(t, _.useCallback((e) => {
			let t = c.current;
			e ? t.set(e, {
				...l.current,
				element: e
			}) : o.current && t.delete(o.current);
		}, [c]), o);
		fe(() => {
			let e = o.current, t = c.current;
			e && t.has(e) && t.set(e, {
				...u,
				element: e
			});
		}, [u, c]);
		let f = _.useRef(null);
		return _.useEffect(() => {
			let e = o.current, t = f.current;
			((t?.element ?? null) !== e || e && t?.itemData !== u) && (f.current = e ? {
				element: e,
				itemData: u
			} : null, s((n) => {
				let r = new sd(n);
				return t && t.element !== e && r.delete(t.element), e && r.set(e, {
					...u,
					element: e
				}), r.sort(hd);
			}));
		}), _.useEffect(() => () => {
			let e = f.current;
			f.current = null, e && s((t) => {
				if (!t.has(e.element)) return t;
				let n = new sd(t);
				return n.delete(e.element), n;
			});
		}, [s]), /* @__PURE__ */ T.jsx(h, {
			"data-radix-collection-item": "",
			ref: d,
			children: r
		});
	});
	function v() {
		return _.useState(new sd());
	}
	function y(t) {
		let { collection: n } = s(e + "CollectionConsumer", t);
		return n;
	}
	function b(t) {
		let { getCollection: n } = a(e + "CollectionConsumer", t);
		return n;
	}
	return g.displayName = m, ad(v, "useInitCollection"), ad(y, "useCollection"), ad(b, "useGetCollection"), [{
		Provider: c,
		Slot: p,
		ItemSlot: g
	}, {
		createCollectionScope: r,
		useCollection: y,
		useGetCollection: b,
		useInitCollection: v
	}];
}
function fd(e, t) {
	if (e === t) return !0;
	if (typeof e != "object" || typeof t != "object" || e == null || t == null) return !1;
	let n = Object.keys(e), r = Object.keys(t);
	if (n.length !== r.length) return !1;
	for (let r of n) if (!Object.prototype.hasOwnProperty.call(t, r) || e[r] !== t[r]) return !1;
	return !0;
}
function pd(e, t) {
	return !!(t.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_PRECEDING);
}
function md(e) {
	let t;
	for (let n of e.keys()) {
		if (t) {
			let e = t.compareDocumentPosition(n);
			if (!(e & Node.DOCUMENT_POSITION_DISCONNECTED) && e & Node.DOCUMENT_POSITION_PRECEDING) return !1;
		}
		t = n;
	}
	return !0;
}
function hd(e, t) {
	return !e[1].element || !t[1].element ? 0 : pd(e[1].element, t[1].element) ? -1 : 1;
}
function gd(e) {
	return new MutationObserver((t) => {
		for (let n of t) if (n.type === "childList") {
			e();
			return;
		}
	});
}
ad(cd, "at"), ad(ld, "toSafeIndex"), ad(ud, "toSafeInteger"), ad(dd, "createCollection"), ad(fd, "shallowEqual"), ad(pd, "isElementPreceding"), ad(md, "isInDocumentOrder"), ad(hd, "sortByDocumentPosition"), ad(gd, "getChildListObserver");
// node_modules/@radix-ui/react-collapsible/dist/index.mjs
var _d = Object.defineProperty, vd = (e, t) => _d(e, "name", {
	value: t,
	configurable: !0
}), yd = "Collapsible", [bd, xd] = /* @__PURE__ */ ue(yd), [Sd, Cd] = bd(yd), wd = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ vd(function(e, t) {
	let { __scopeCollapsible: n, open: r, defaultOpen: i, disabled: a, onOpenChange: o, ...s } = e, [c, l] = E({
		prop: r,
		defaultProp: i ?? !1,
		onChange: o,
		caller: yd
	});
	return /* @__PURE__ */ T.jsx(Sd, {
		scope: n,
		disabled: a,
		contentId: ge(),
		open: c,
		onOpenToggle: _.useCallback(() => l((e) => !e), [l]),
		children: /* @__PURE__ */ T.jsx(_t.div, {
			"data-state": rf(c),
			"data-disabled": a ? "" : void 0,
			...s,
			ref: t
		})
	});
}, "Collapsible")), Td = "CollapsibleTrigger", Ed = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ vd(function(e, t) {
	let { __scopeCollapsible: n, ...r } = e, i = Cd(Td, n);
	return /* @__PURE__ */ T.jsx(_t.button, {
		type: "button",
		"aria-controls": i.open ? i.contentId : void 0,
		"aria-expanded": i.open || !1,
		"data-state": rf(i.open),
		"data-disabled": i.disabled ? "" : void 0,
		disabled: i.disabled,
		...r,
		ref: t,
		onClick: x(e.onClick, i.onOpenToggle)
	});
}, "CollapsibleTrigger")), ef = "CollapsibleContent", tf = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ vd(function(e, t) {
	let { forceMount: n, ...r } = e, i = Cd(ef, e.__scopeCollapsible);
	return /* @__PURE__ */ T.jsx(sr, {
		present: n || i.open,
		children: ({ present: e }) => /* @__PURE__ */ T.jsx(nf, {
			...r,
			ref: t,
			present: e
		})
	});
}, "CollapsibleContent")), nf = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ vd(function(e, t) {
	let { __scopeCollapsible: n, present: r, children: i, ...a } = e, o = Cd(ef, n), [s, c] = _.useState(r), l = _.useRef(null), u = w(t, l), d = _.useRef(0), f = d.current, p = _.useRef(0), m = p.current, h = o.open || s, g = _.useRef(h), v = _.useRef(void 0);
	return _.useEffect(() => {
		let e = requestAnimationFrame(() => g.current = !1);
		return () => cancelAnimationFrame(e);
	}, []), fe(() => {
		let e = l.current;
		if (e) {
			v.current = v.current || {
				transitionDuration: e.style.transitionDuration,
				animationName: e.style.animationName
			}, e.style.transitionDuration = "0s", e.style.animationName = "none";
			let t = e.getBoundingClientRect();
			d.current = t.height, p.current = t.width, g.current || (e.style.transitionDuration = v.current.transitionDuration, e.style.animationName = v.current.animationName), c(r);
		}
	}, [o.open, r]), /* @__PURE__ */ T.jsx(_t.div, {
		"data-state": rf(o.open),
		"data-disabled": o.disabled ? "" : void 0,
		id: o.contentId,
		hidden: !h,
		...a,
		ref: u,
		style: {
			"--radix-collapsible-content-height": f ? `${f}px` : void 0,
			"--radix-collapsible-content-width": m ? `${m}px` : void 0,
			...e.style
		},
		children: h && i
	});
}, "CollapsibleContentImpl"));
function rf(e) {
	return e ? "open" : "closed";
}
vd(rf, "getState");
// node_modules/@radix-ui/react-direction/dist/index.mjs
var af = Object.defineProperty, of = {
	LTR: "ltr",
	RTL: "rtl"
}, sf = _.createContext(void 0);
function cf(e) {
	let t = _.useContext(sf);
	return e || t || of.LTR;
}
((e, t) => af(e, "name", {
	value: t,
	configurable: !0
}))(cf, "useDirection");
// node_modules/@radix-ui/react-accordion/dist/index.mjs
var lf = Object.defineProperty, uf = (e, t) => lf(e, "name", {
	value: t,
	configurable: !0
}), df = {
	Single: "single",
	Multiple: "multiple"
}, ff = {
	Vertical: "vertical",
	Horizontal: "horizontal"
}, pf = {
	LTR: "ltr",
	RTL: "rtl"
}, mf = "Accordion", hf = [
	"Home",
	"End",
	"ArrowDown",
	"ArrowUp",
	"ArrowLeft",
	"ArrowRight"
], [gf, { useGetCollection: _f, createCollectionScope: vf }] = /* @__PURE__ */ dd(mf), [yf, bf] = /* @__PURE__ */ ue(mf, [vf, xd]), xf = xd(), Sf = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ uf(function(e, t) {
	let { type: n, ...r } = e, i = r, a = r;
	return /* @__PURE__ */ T.jsx(gf.Provider, {
		scope: e.__scopeAccordion,
		children: n === df.Multiple ? /* @__PURE__ */ T.jsx(tp, {
			...a,
			ref: t
		}) : /* @__PURE__ */ T.jsx(ep, {
			...i,
			ref: t
		})
	});
}, "Accordion")), [Cf, wf] = yf(mf), [Tf, Ef] = yf(mf, { collapsible: !1 }), ep = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ uf(function(e, t) {
	let { value: n, defaultValue: r, onValueChange: i = /* @__PURE__ */ uf(() => {}, "onValueChange"), collapsible: a = !1, ...o } = e, [s, c] = E({
		prop: n,
		defaultProp: r ?? "",
		onChange: i,
		caller: mf
	});
	return /* @__PURE__ */ T.jsx(Cf, {
		scope: e.__scopeAccordion,
		value: _.useMemo(() => s ? [s] : [], [s]),
		onItemOpen: c,
		onItemClose: _.useCallback(() => a && c(""), [a, c]),
		children: /* @__PURE__ */ T.jsx(Tf, {
			scope: e.__scopeAccordion,
			collapsible: a,
			children: /* @__PURE__ */ T.jsx(ip, {
				...o,
				ref: t
			})
		})
	});
}, "AccordionImplSingle")), tp = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ uf(function(e, t) {
	let { value: n, defaultValue: r, onValueChange: i = /* @__PURE__ */ uf(() => {}, "onValueChange"), ...a } = e, [o, s] = E({
		prop: n,
		defaultProp: r ?? [],
		onChange: i,
		caller: mf
	}), c = _.useCallback((e) => s((t = []) => [...t, e]), [s]), l = _.useCallback((e) => s((t = []) => t.filter((t) => t !== e)), [s]);
	return /* @__PURE__ */ T.jsx(Cf, {
		scope: e.__scopeAccordion,
		value: o,
		onItemOpen: c,
		onItemClose: l,
		children: /* @__PURE__ */ T.jsx(Tf, {
			scope: e.__scopeAccordion,
			collapsible: !0,
			children: /* @__PURE__ */ T.jsx(ip, {
				...a,
				ref: t
			})
		})
	});
}, "AccordionImplMultiple")), [np, rp] = yf(mf), ip = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ uf(function(e, t) {
	let { __scopeAccordion: n, disabled: r, dir: i, orientation: a = ff.Vertical, ...o } = e, s = w(_.useRef(null), t), c = _f(n), l = cf(i) === pf.LTR, u = x(e.onKeyDown, (e) => {
		if (!hf.includes(e.key)) return;
		let t = c(), n = e.target, r = t.filter(([, e]) => !e.element.disabled), i = r.findIndex(([, e]) => e.element === n), o = r.size;
		if (i === -1) return;
		e.preventDefault();
		let s = i, u = o - 1, d = /* @__PURE__ */ uf(() => {
			(s = i + 1) > u && (s = 0);
		}, "moveNext"), f = /* @__PURE__ */ uf(() => {
			(s = i - 1) < 0 && (s = u);
		}, "movePrev");
		switch (e.key) {
			case "Home":
				s = 0;
				break;
			case "End":
				s = u;
				break;
			case "ArrowRight":
				a === ff.Horizontal && (l ? d() : f());
				break;
			case "ArrowDown":
				a === ff.Vertical && d();
				break;
			case "ArrowLeft":
				a === ff.Horizontal && (l ? f() : d());
				break;
			case "ArrowUp": a === ff.Vertical && f();
		}
		let p = s % o;
		r.at(p)?.element.focus();
	});
	return /* @__PURE__ */ T.jsx(np, {
		scope: n,
		disabled: r,
		direction: i,
		orientation: a,
		children: /* @__PURE__ */ T.jsx(gf.Slot, {
			scope: n,
			children: /* @__PURE__ */ T.jsx(_t.div, {
				...o,
				"data-orientation": a,
				ref: s,
				onKeyDown: r ? void 0 : u
			})
		})
	});
}, "AccordionImpl")), ap = "AccordionItem", [op, sp] = yf(ap), cp = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ uf(function(e, t) {
	let { __scopeAccordion: n, value: r, ...i } = e, a = rp(ap, n), o = wf(ap, n), s = xf(n), c = ge(), l = r && o.value.includes(r) || !1, u = a.disabled || e.disabled;
	return /* @__PURE__ */ T.jsx(op, {
		scope: n,
		open: l,
		disabled: u,
		triggerId: c,
		children: /* @__PURE__ */ T.jsx(wd, {
			"data-orientation": a.orientation,
			"data-state": pp(l),
			...s,
			...i,
			ref: t,
			disabled: u,
			open: l,
			onOpenChange: (e) => {
				e ? o.onItemOpen(r) : o.onItemClose(r);
			}
		})
	});
}, "AccordionItem")), lp = "AccordionHeader", up = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ uf(function(e, t) {
	let { __scopeAccordion: n, ...r } = e, i = rp(mf, n), a = sp(lp, n);
	return /* @__PURE__ */ T.jsx(_t.h3, {
		"data-orientation": i.orientation,
		"data-state": pp(a.open),
		"data-disabled": a.disabled ? "" : void 0,
		...r,
		ref: t
	});
}, "AccordionHeader")), dp = "AccordionTrigger", I = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ uf(function(e, t) {
	let { __scopeAccordion: n, ...r } = e, i = rp(mf, n), a = sp(dp, n), o = Ef(dp, n), s = xf(n);
	return /* @__PURE__ */ T.jsx(gf.ItemSlot, {
		scope: n,
		children: /* @__PURE__ */ T.jsx(Ed, {
			"aria-disabled": a.open && !o.collapsible || void 0,
			"data-orientation": i.orientation,
			id: a.triggerId,
			...s,
			...r,
			ref: t
		})
	});
}, "AccordionTrigger")), L = "AccordionContent", fp = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ uf(function(e, t) {
	let { __scopeAccordion: n, ...r } = e, i = rp(mf, n), a = sp(L, n), o = xf(n);
	return /* @__PURE__ */ T.jsx(tf, {
		role: "region",
		"aria-labelledby": a.triggerId,
		"data-orientation": i.orientation,
		...o,
		...r,
		ref: t,
		style: {
			"--radix-accordion-content-height": "var(--radix-collapsible-content-height)",
			"--radix-accordion-content-width": "var(--radix-collapsible-content-width)",
			...e.style
		}
	});
}, "AccordionContent"));
function pp(e) {
	return e ? "open" : "closed";
}
uf(pp, "getState");
// react-ui/src/components.tsx
function mp({ title: e, children: t, icon: n, note: r }) {
	return /* @__PURE__ */ T.jsx(Sf, {
		className: "sl-disclosure",
		type: "single",
		collapsible: !0,
		children: /* @__PURE__ */ T.jsxs(cp, {
			value: "content",
			children: [/* @__PURE__ */ T.jsx(up, { children: /* @__PURE__ */ T.jsxs(I, {
				className: "sl-disclosure-trigger",
				children: [
					n && /* @__PURE__ */ T.jsx(n, { size: 18 }),
					/* @__PURE__ */ T.jsxs("span", { children: [e, r && /* @__PURE__ */ T.jsx("small", { children: r })] }),
					/* @__PURE__ */ T.jsx(bs, {
						size: 17,
						className: "sl-chevron"
					})
				]
			}) }), /* @__PURE__ */ T.jsx(fp, {
				className: "sl-disclosure-content",
				children: /* @__PURE__ */ T.jsx("div", { children: t })
			})]
		})
	});
}
function R({ name: e, label: t, state: n, bridge: r, placeholder: i, error: a, hint: o, rows: s, options: c, wide: l }) {
	let u = `react-${e}`, d = {
		id: u,
		value: n.fields[e],
		onChange: (t) => r.setField(e, t.target.value),
		"aria-invalid": a ? !0 : void 0,
		"aria-describedby": a || o ? `${u}-hint` : void 0
	};
	return /* @__PURE__ */ T.jsxs("div", {
		className: `sl-field${l ? " sl-wide" : ""}`,
		children: [
			/* @__PURE__ */ T.jsx("label", {
				htmlFor: u,
				children: t
			}),
			c ? /* @__PURE__ */ T.jsxs("div", {
				className: "sl-select-wrap",
				children: [/* @__PURE__ */ T.jsx("select", {
					...d,
					children: c.map((e) => /* @__PURE__ */ T.jsx("option", {
						value: e.value,
						disabled: e.disabled,
						children: e.label
					}, e.value))
				}), /* @__PURE__ */ T.jsx(bs, {
					size: 17,
					"aria-hidden": "true"
				})]
			}) : s ? /* @__PURE__ */ T.jsx("textarea", {
				...d,
				rows: s,
				maxLength: 2e3,
				placeholder: i
			}) : /* @__PURE__ */ T.jsx("input", {
				...d,
				maxLength: e === "titulo" ? 240 : 300,
				placeholder: i
			}),
			(a || o) && /* @__PURE__ */ T.jsx("small", {
				id: `${u}-hint`,
				className: a ? "sl-field-error" : "",
				children: a || o
			})
		]
	});
}
function hp({ title: e, description: t, icon: n }) {
	return /* @__PURE__ */ T.jsxs("div", {
		className: "sl-card-heading",
		children: [/* @__PURE__ */ T.jsx("span", {
			className: "sl-card-icon",
			children: /* @__PURE__ */ T.jsx(n, {
				size: 23,
				"aria-hidden": "true"
			})
		}), /* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsx("h2", {
			id: "react-step-heading",
			tabIndex: -1,
			children: e
		}), /* @__PURE__ */ T.jsx("p", { children: t })] })]
	});
}
// react-ui/src/DataStep.tsx
var gp = [
	{
		value: "INICIAL",
		label: "Inicial",
		Icon: su
	},
	{
		value: "PRIMARIA",
		label: "Primaria",
		Icon: fs
	},
	{
		value: "SECUNDARIA",
		label: "Secundaria",
		Icon: hc
	}
], _p = [
	45,
	60,
	90,
	120
];
function vp({ state: e, bridge: t, errors: n }) {
	let r = e.grades.includes(e.fields.grado), i = Number(e.fields.duracion.match(/^\s*(\d+)\s*(?:min(?:utos)?\.?)?\s*$/i)?.[1]), a = [{
		value: "",
		label: e.fields.nivel === "INICIAL" ? "Selecciona la edad" : "Selecciona el grado"
	}, ...e.grades.map((e) => ({
		value: e,
		label: e.includes("años") ? e : `${e.replace("°", ".º")} grado`
	}))];
	return e.fields.grado && !r && a.push({
		value: e.fields.grado,
		label: `${e.fields.grado} · revisa el nivel`
	}), /* @__PURE__ */ T.jsxs("section", {
		className: "sl-card sl-main-card",
		"aria-labelledby": "react-step-heading",
		children: [/* @__PURE__ */ T.jsx(hp, {
			icon: hc,
			title: "Cuéntanos sobre tu clase",
			description: "Elige el grupo, el área y la duración de la clase."
		}), /* @__PURE__ */ T.jsxs("div", {
			className: "sl-form-body",
			children: [
				/* @__PURE__ */ T.jsxs("fieldset", {
					className: "sl-choice-field",
					children: [/* @__PURE__ */ T.jsx("legend", { children: "Nivel educativo" }), /* @__PURE__ */ T.jsx("div", {
						className: "sl-levels",
						children: gp.map(({ value: n, label: r, Icon: i }) => /* @__PURE__ */ T.jsxs("label", {
							className: "sl-choice sl-level",
							children: [
								/* @__PURE__ */ T.jsx("input", {
									type: "radio",
									name: "react-level",
									value: n,
									checked: e.fields.nivel === n,
									onChange: () => t.setField("nivel", n)
								}),
								/* @__PURE__ */ T.jsx(i, {
									size: 20,
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ T.jsx("span", { children: r })
							]
						}, n))
					})]
				}),
				/* @__PURE__ */ T.jsxs("div", {
					className: "sl-field-grid",
					children: [
						/* @__PURE__ */ T.jsx(R, {
							name: "grado",
							label: e.fields.nivel === "INICIAL" ? "Edad de tus estudiantes" : "Grado de tus estudiantes",
							state: e,
							bridge: t,
							options: a,
							error: n.grado
						}),
						/* @__PURE__ */ T.jsx(R, {
							name: "area",
							label: "Área curricular",
							state: e,
							bridge: t,
							options: e.areas.map((e) => e.value ? e : {
								...e,
								label: "Selecciona un área"
							}),
							error: n.area
						}),
						/* @__PURE__ */ T.jsx(R, {
							name: "titulo",
							label: "¿Qué aprenderán hoy?",
							state: e,
							bridge: t,
							placeholder: "Ej. Descubrimos las matemáticas en nuestro mercado",
							hint: "Dale un título que describa el aprendizaje de la sesión.",
							error: n.titulo,
							wide: !0
						}),
						/* @__PURE__ */ T.jsxs("div", {
							className: "sl-duration sl-wide",
							children: [/* @__PURE__ */ T.jsxs("fieldset", {
								className: "sl-choice-field",
								children: [/* @__PURE__ */ T.jsxs("legend", { children: [/* @__PURE__ */ T.jsx(tc, {
									size: 17,
									"aria-hidden": "true"
								}), " Duraciones habituales"] }), /* @__PURE__ */ T.jsx("div", {
									className: "sl-duration-options",
									children: _p.map((e) => /* @__PURE__ */ T.jsxs("label", {
										className: "sl-choice",
										children: [/* @__PURE__ */ T.jsx("input", {
											type: "radio",
											name: "react-duration",
											value: e,
											checked: i === e,
											onChange: () => t.setField("duracion", `${e} min`)
										}), /* @__PURE__ */ T.jsxs("span", { children: [e, " min"] })]
									}, e))
								})]
							}), /* @__PURE__ */ T.jsx(R, {
								name: "duracion",
								label: "Duración en minutos",
								state: e,
								bridge: t,
								placeholder: "Ej. 80 min",
								error: n.duracion
							})]
						})
					]
				}),
				/* @__PURE__ */ T.jsxs(mp, {
					icon: ms,
					title: "Tu institución y tu aula",
					note: "Opcional · puedes completarlo después",
					children: [/* @__PURE__ */ T.jsxs("div", {
						className: "sl-field-grid",
						children: [
							/* @__PURE__ */ T.jsx(R, {
								name: "institucion",
								label: "Institución educativa",
								state: e,
								bridge: t,
								wide: !0
							}),
							/* @__PURE__ */ T.jsx(R, {
								name: "docente",
								label: "Docente",
								state: e,
								bridge: t
							}),
							/* @__PURE__ */ T.jsx(R, {
								name: "seccion",
								label: "Sección",
								state: e,
								bridge: t,
								placeholder: "Ej. A"
							}),
							/* @__PURE__ */ T.jsx(R, {
								name: "director",
								label: "Director/a",
								state: e,
								bridge: t
							}),
							/* @__PURE__ */ T.jsx(R, {
								name: "ugel",
								label: "UGEL",
								state: e,
								bridge: t
							})
						]
					}), /* @__PURE__ */ T.jsx("p", {
						className: "sl-small-note",
						children: "Usamos los datos disponibles de tu perfil sin reemplazar lo que ya escribiste."
					})]
				})
			]
		})]
	});
}
// react-ui/src/bridge.ts
var z = (e) => e.split(/[;\n]+/).map((e) => e.trim().replace(/^[•*]\s*/, "")).filter(Boolean), yp = (e) => e.trim().replace(/[.。]+$/u, "").replace(/\s+/g, " ").toLocaleLowerCase("es"), bp = (e, t) => z(e).some((e) => yp(e) === yp(t));
// react-ui/src/LearningStep.tsx
function xp({ state: e, bridge: t }) {
	let n = e.profiles.filter((t) => bp(e.fields.competencia, t.competency.officialName));
	return /* @__PURE__ */ T.jsxs("section", {
		className: "sl-card sl-main-card",
		"aria-labelledby": "react-step-heading",
		children: [/* @__PURE__ */ T.jsx(hp, {
			icon: us,
			title: "Define los aprendizajes",
			description: "Elige qué trabajarán tus estudiantes y aporta tus ideas para la clase."
		}), /* @__PURE__ */ T.jsxs("div", {
			className: "sl-form-body",
			children: [
				/* @__PURE__ */ T.jsxs("div", {
					className: e.profiles.length ? "sl-inline-info" : "sl-inline-info caution",
					children: [/* @__PURE__ */ T.jsx(xu, { size: 19 }), /* @__PURE__ */ T.jsx("p", { children: e.profiles.length ? "Referencias curriculares de perfiles piloto. Revisa su correspondencia con tu programa curricular." : e.curriculumStatus || "Comprobando la cobertura curricular…" })]
				}),
				/* @__PURE__ */ T.jsxs("div", {
					className: "sl-section-label",
					children: [/* @__PURE__ */ T.jsx("h3", { children: "Competencias y capacidades" }), /* @__PURE__ */ T.jsxs("span", {
						className: "sl-count",
						children: [n.length, " seleccionadas"]
					})]
				}),
				/* @__PURE__ */ T.jsx("div", {
					className: "sl-competencies",
					children: e.profiles.map((n, r) => {
						let i = bp(e.fields.competencia, n.competency.officialName);
						return /* @__PURE__ */ T.jsxs("div", {
							className: `sl-competency${i ? " selected" : ""}`,
							children: [/* @__PURE__ */ T.jsxs("label", {
								className: "sl-competency-label",
								children: [/* @__PURE__ */ T.jsx("input", {
									type: "checkbox",
									checked: i,
									onChange: () => t.toggleCompetency(r)
								}), /* @__PURE__ */ T.jsx("span", { children: n.competency.officialName })]
							}), i && /* @__PURE__ */ T.jsx("div", {
								className: "sl-capacities",
								children: n.capacities.map((n, i) => /* @__PURE__ */ T.jsxs("label", { children: [/* @__PURE__ */ T.jsx("input", {
									type: "checkbox",
									checked: bp(e.fields.capacidad, n.officialName),
									onChange: () => t.toggleCapacity(r, i)
								}), /* @__PURE__ */ T.jsx("span", { children: n.officialName })] }, n.officialName))
							})]
						}, n.id);
					})
				}),
				/* @__PURE__ */ T.jsxs(mp, {
					icon: Sl,
					title: e.profiles.length ? "Ajustar o aportar aprendizajes manualmente" : "Añadir aprendizajes de tu programa curricular",
					children: [/* @__PURE__ */ T.jsx(R, {
						name: "competencia",
						label: "Competencias",
						state: e,
						bridge: t,
						rows: 3,
						hint: "Una por línea o separadas por punto y coma."
					}), /* @__PURE__ */ T.jsx(R, {
						name: "capacidad",
						label: "Capacidades",
						state: e,
						bridge: t,
						rows: 3
					})]
				}),
				/* @__PURE__ */ T.jsx(R, {
					name: "desempeno",
					label: "Desempeño precisado",
					state: e,
					bridge: t,
					rows: 3,
					placeholder: "¿Qué desempeño observable esperas en esta sesión?",
					hint: "Aporta el desempeño de tu programa curricular y contextualízalo para tu aula."
				}),
				n.length > 0 && /* @__PURE__ */ T.jsx(mp, {
					icon: us,
					title: "Consultar desempeños de referencia",
					children: n.map((t) => /* @__PURE__ */ T.jsxs("div", {
						className: "sl-reference",
						children: [
							/* @__PURE__ */ T.jsx("strong", { children: t.competency.officialName }),
							/* @__PURE__ */ T.jsx("p", { children: t.provenance?.reviewNote || "Referencia piloto sujeta a cotejo con el programa curricular del MINEDU." }),
							/* @__PURE__ */ T.jsx("ul", { children: (t.performancesByGrade?.[e.fields.grado.match(/\d+/)?.[0] || ""] || []).map((e) => /* @__PURE__ */ T.jsx("li", { children: e.description }, e.description)) })
						]
					}, t.id))
				}),
				/* @__PURE__ */ T.jsxs("div", {
					className: "sl-ideas-card",
					children: [
						/* @__PURE__ */ T.jsxs("div", {
							className: "sl-ideas-heading",
							children: [/* @__PURE__ */ T.jsx("span", { children: /* @__PURE__ */ T.jsx(Cc, { size: 21 }) }), /* @__PURE__ */ T.jsx("h3", { children: "Propuestas para la clase" })]
						}),
						/* @__PURE__ */ T.jsx(R, {
							name: "activities",
							label: "Actividades que te gustaría incluir",
							state: e,
							bridge: t,
							rows: 3,
							placeholder: "Ej. Explorar precios del mercado y comparar cantidades en equipos"
						}),
						/* @__PURE__ */ T.jsx(R, {
							name: "criteria",
							label: "Criterios de evaluación",
							state: e,
							bridge: t,
							rows: 3,
							placeholder: "¿Cómo reconocerás que están aprendiendo? Un criterio por línea."
						}),
						/* @__PURE__ */ T.jsx(R, {
							name: "evidence",
							label: "Evidencia de aprendizaje",
							state: e,
							bridge: t,
							rows: 2,
							placeholder: "¿Qué producirán o demostrarán tus estudiantes?"
						}),
						/* @__PURE__ */ T.jsx("p", {
							className: "sl-small-note",
							children: "Si dejas estas propuestas vacías, podrás revisar las que complete la IA al generar. No se presentarán como textos curriculares oficiales."
						})
					]
				})
			]
		})]
	});
}
// react-ui/src/ReviewStep.tsx
function Sp({ state: e, bridge: t }) {
	let n = e.fields;
	return /* @__PURE__ */ T.jsxs("section", {
		className: "sl-card sl-main-card",
		"aria-labelledby": "react-step-heading",
		children: [/* @__PURE__ */ T.jsx(hp, {
			icon: vs,
			title: "Tu sesión está tomando forma",
			description: "Revisa el contexto y ajusta lo que necesites antes de generar."
		}), /* @__PURE__ */ T.jsxs("div", {
			className: "sl-form-body",
			children: [
				/* @__PURE__ */ T.jsxs("div", {
					className: "sl-review-title",
					children: [/* @__PURE__ */ T.jsx("span", {
						className: "sl-review-check",
						children: /* @__PURE__ */ T.jsx(gs, { size: 22 })
					}), /* @__PURE__ */ T.jsxs("div", { children: [
						/* @__PURE__ */ T.jsx("small", { children: "SESIÓN DE APRENDIZAJE" }),
						/* @__PURE__ */ T.jsx("h3", { children: n.titulo }),
						/* @__PURE__ */ T.jsxs("p", { children: [[
							n.nivel,
							n.grado,
							n.area
						].filter(Boolean).join(" · "), /* @__PURE__ */ T.jsxs("span", { children: [" · ", n.duracion] })] })
					] })]
				}),
				/* @__PURE__ */ T.jsx("div", {
					className: "sl-review-grid",
					children: [
						["Competencias", n.competencia],
						["Capacidades", n.capacidad],
						["Desempeño", n.desempeno],
						["Actividades propuestas", n.activities],
						["Criterios de evaluación", n.criteria],
						["Evidencia", n.evidence]
					].map(([e, t]) => /* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsx("h4", { children: e }), /* @__PURE__ */ T.jsx("p", { children: t || "Por definir y revisar con el resultado" })] }, e))
				}),
				e.warnings.length > 0 && /* @__PURE__ */ T.jsx(mp, {
					icon: xu,
					title: "Aspectos para revisar",
					note: `${e.warnings.length} observaciones · no bloquean por sí solas la generación`,
					children: /* @__PURE__ */ T.jsx("ul", {
						className: "sl-warning-list",
						children: e.warnings.map((e) => /* @__PURE__ */ T.jsx("li", { children: e }, e))
					})
				}),
				/* @__PURE__ */ T.jsx("div", {
					className: "sl-section-label",
					children: /* @__PURE__ */ T.jsx("h3", { children: "Opciones de la sesión" })
				}),
				/* @__PURE__ */ T.jsxs(mp, {
					icon: El,
					title: "IA y metodología",
					note: "Calidad de generación y enfoque didáctico",
					children: [
						/* @__PURE__ */ T.jsxs("div", {
							className: "sl-field-grid",
							children: [/* @__PURE__ */ T.jsx(R, {
								name: "quality",
								label: "Modo de calidad",
								state: e,
								bridge: t,
								options: e.qualities
							}), /* @__PURE__ */ T.jsx(R, {
								name: "methodology",
								label: "Metodología",
								state: e,
								bridge: t,
								options: e.methodologies
							})]
						}),
						/* @__PURE__ */ T.jsx("p", {
							className: "sl-small-note",
							children: "Las opciones dependen de tu cuenta y disponibilidad. Los créditos y permisos se comprueban al generar."
						}),
						/* @__PURE__ */ T.jsx("button", {
							className: "sl-text-button",
							type: "button",
							onClick: () => void t.refreshAvailability(),
							children: "Volver a comprobar disponibilidad"
						})
					]
				}),
				/* @__PURE__ */ T.jsxs(mp, {
					icon: bl,
					title: "Material de referencia",
					note: e.sourceFile || "Un archivo para dar contexto a la IA",
					children: [e.sourceFile ? /* @__PURE__ */ T.jsxs("div", {
						className: "sl-attached-file",
						children: [
							/* @__PURE__ */ T.jsx(lc, { size: 22 }),
							/* @__PURE__ */ T.jsx("span", { children: e.sourceFile }),
							/* @__PURE__ */ T.jsx("button", {
								type: "button",
								className: "sl-icon-button",
								"aria-label": "Quitar archivo",
								onClick: () => t.removeAttachment(),
								children: /* @__PURE__ */ T.jsx(yu, { size: 18 })
							})
						]
					}) : /* @__PURE__ */ T.jsxs("label", {
						className: "sl-upload",
						children: [
							/* @__PURE__ */ T.jsx(bl, { size: 25 }),
							/* @__PURE__ */ T.jsx("strong", { children: "Añade una referencia para tu clase" }),
							/* @__PURE__ */ T.jsx("span", { children: "Un material que ayude a contextualizar el aprendizaje." }),
							/* @__PURE__ */ T.jsx("input", {
								"aria-label": "Adjuntar referencia",
								type: "file",
								onChange: (e) => {
									let n = e.target.files?.[0];
									n && t.setAttachment(n);
								}
							})
						]
					}), /* @__PURE__ */ T.jsx(R, {
						name: "sourceInstruction",
						label: "¿Cómo usamos esta referencia?",
						state: e,
						bridge: t,
						rows: 2,
						placeholder: "Ej. Toma la situación de la primera página como punto de partida"
					})]
				}),
				/* @__PURE__ */ T.jsxs(mp, {
					icon: ml,
					title: "Documento y presentación",
					note: "Plantilla y estilo de exportación",
					children: [/* @__PURE__ */ T.jsxs("div", {
						className: "sl-field-grid",
						children: [/* @__PURE__ */ T.jsx(R, {
							name: "template",
							label: "Tipo de sesión",
							state: e,
							bridge: t,
							options: e.templates
						}), /* @__PURE__ */ T.jsx(R, {
							name: "designPreset",
							label: "Estilo del documento",
							state: e,
							bridge: t,
							options: e.presets
						})]
					}), /* @__PURE__ */ T.jsx("button", {
						type: "button",
						className: "sl-text-button",
						onClick: () => t.showLegacy("advanced"),
						children: "Abrir todas las opciones del editor"
					})]
				}),
				/* @__PURE__ */ T.jsx(mp, {
					icon: Tu,
					title: "Estudiantes",
					note: z(n.alumnos).length ? `${z(n.alumnos).length} registrados` : "Opcional · puedes generar sin una lista",
					children: /* @__PURE__ */ T.jsx(R, {
						name: "alumnos",
						label: "Lista de estudiantes",
						state: e,
						bridge: t,
						rows: 5,
						hint: "Un nombre por línea. Puedes añadir la lista después de generar."
					})
				}),
				/* @__PURE__ */ T.jsxs("div", {
					className: "sl-generation-note",
					children: [/* @__PURE__ */ T.jsx(au, { size: 20 }), /* @__PURE__ */ T.jsx("p", { children: "La IA elaborará una propuesta para tu revisión. Mantén esta pestaña abierta durante la generación y comprueba el resultado antes de usarlo en clase." })]
				}),
				e.hasDocument && /* @__PURE__ */ T.jsx("p", {
					className: "sl-small-note",
					children: "Las propuestas que ajustes aquí se aplican al generar de nuevo. Para editar directamente la sesión guardada, abre el editor avanzado."
				})
			]
		})]
	});
}
// react-ui/src/SessionSummary.tsx
function Cp({ state: e }) {
	let { titulo: t, grado: n, duracion: r, area: i, competencia: a } = e.fields, o = z(a);
	return /* @__PURE__ */ T.jsx("aside", {
		className: "sl-summary",
		"aria-labelledby": "sl-summary-title",
		children: /* @__PURE__ */ T.jsxs("div", {
			className: "sl-session-preview",
			children: [
				/* @__PURE__ */ T.jsxs("h2", {
					id: "sl-summary-title",
					children: [/* @__PURE__ */ T.jsx(lc, {
						size: 19,
						"aria-hidden": "true"
					}), " Resumen de la sesión"]
				}),
				/* @__PURE__ */ T.jsx("p", {
					className: "sl-summary-document-title",
					children: t || "Sesión sin título"
				}),
				/* @__PURE__ */ T.jsxs("dl", {
					className: "sl-summary-facts",
					children: [
						/* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsx("dt", { children: "Grupo" }), /* @__PURE__ */ T.jsx("dd", { children: n || "Por definir" })] }),
						/* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsx("dt", { children: "Duración" }), /* @__PURE__ */ T.jsx("dd", { children: r || "Por definir" })] }),
						/* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsx("dt", { children: "Área" }), /* @__PURE__ */ T.jsx("dd", { children: i || "Por definir" })] }),
						/* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsx("dt", { children: "Competencias" }), /* @__PURE__ */ T.jsx("dd", { children: o.length || "Por definir" })] })
					]
				})
			]
		})
	});
}
// react-ui/src/App.tsx
var wp = [
	"Datos",
	"Aprendizajes",
	"Revisión"
];
function Tp({ bridge: e }) {
	let t = v.useSyncExternalStore(e.subscribe, e.getSnapshot), [n, r] = v.useState(0), [i, a] = v.useState({}), [o, s] = v.useState(""), c = v.useRef(null);
	v.useEffect(() => {
		if (![
			"#/app",
			"#/editor",
			"#/sessions/new"
		].includes(window.location.hash)) return;
		e.prepare();
		let t = e.getSnapshot();
		!t.hasDocument && !t.fields.duracion && e.setField("duracion", "90 min");
	}, [e]), v.useEffect(() => {
		let e = () => {
			r(0), a({}), s("");
		};
		return window.addEventListener("spacelab:session-cleared", e), () => window.removeEventListener("spacelab:session-cleared", e);
	}, []), v.useLayoutEffect(() => {
		t.view === "wizard" && (c.current?.scrollTo({
			top: 0,
			behavior: "instant"
		}), document.getElementById("react-step-heading")?.focus({ preventScroll: !0 }));
	}, [n, t.view]), v.useEffect(() => {
		window.dispatchEvent(new CustomEvent("spacelab:frontend-navigate"));
	}, [n, t.view]);
	function l() {
		let t = e.validate();
		return a(Object.fromEntries(t.map((e) => [e.id.replace("input-", ""), e.message]))), !t.length || (r(0), s("Revisa los datos señalados para continuar."), requestAnimationFrame(() => document.getElementById(`react-${t[0].id.replace("input-", "")}`)?.focus()), !1);
	}
	function u(e) {
		(e < n || l()) && (r(e), s(""));
	}
	async function d() {
		if (!l()) return;
		s("");
		let t = e.getSnapshot().generated;
		await e.generate(), e.getSnapshot().generated === t && s("La sesión todavía no se generó. Revisa el aviso, tu cuenta y las opciones seleccionadas.");
	}
	let f = t.view === "planning", p = t.view === "legacy";
	return /* @__PURE__ */ T.jsxs(T.Fragment, { children: [/* @__PURE__ */ T.jsx(rd, {
		bridge: e,
		state: t
	}), !p && /* @__PURE__ */ T.jsxs("div", {
		className: "sl-app",
		children: [/* @__PURE__ */ T.jsx("a", {
			className: "sl-skip",
			href: f ? "#planning-title" : "#react-step-heading",
			onClick: (e) => {
				e.preventDefault(), document.getElementById(f ? "planning-title" : "react-step-heading")?.focus();
			},
			children: "Ir al generador"
		}), /* @__PURE__ */ T.jsxs("div", {
			className: "sl-workspace",
			children: [/* @__PURE__ */ T.jsxs("header", {
				className: "sl-topbar",
				children: [
					/* @__PURE__ */ T.jsxs("span", {
						className: "sl-mobile-brand",
						children: [
							/* @__PURE__ */ T.jsx(em, {}),
							"Space",
							/* @__PURE__ */ T.jsx("span", { children: "Lab" })
						]
					}),
					/* @__PURE__ */ T.jsxs("div", {
						className: "sl-breadcrumb",
						children: [
							/* @__PURE__ */ T.jsx("span", { children: "Planificador" }),
							/* @__PURE__ */ T.jsx(Ss, { size: 14 }),
							/* @__PURE__ */ T.jsx("strong", { children: f ? "Unidades y experiencias" : t.linked ? "Sesión vinculada" : "Nueva sesión" })
						]
					}),
					/* @__PURE__ */ T.jsxs("div", {
						className: "sl-topbar-actions",
						children: [
							t.account.signedIn && /* @__PURE__ */ T.jsxs("button", {
								type: "button",
								className: "sl-credits-chip",
								onClick: () => e.openPlans(),
								title: "Ver créditos de IA y planes",
								children: [/* @__PURE__ */ T.jsx(au, {
									size: 15,
									"aria-hidden": "true"
								}), /* @__PURE__ */ T.jsx("span", { children: t.account.credits || "-- créditos" })]
							}),
							/* @__PURE__ */ T.jsx("button", {
								type: "button",
								className: "sl-icon-button",
								"aria-label": t.theme === "dark" ? "Usar tema claro" : "Usar tema oscuro",
								onClick: () => e.toggleTheme(),
								children: t.theme === "dark" ? /* @__PURE__ */ T.jsx(lu, { size: 19 }) : /* @__PURE__ */ T.jsx(fl, { size: 19 })
							}),
							/* @__PURE__ */ T.jsx(B, {}),
							t.account.signedIn ? /* @__PURE__ */ T.jsxs("details", {
								className: "command-menu sl-account-menu",
								children: [/* @__PURE__ */ T.jsxs("summary", {
									className: "sl-account",
									"aria-label": "Menú de cuenta",
									children: [
										/* @__PURE__ */ T.jsx("span", {
											className: "sl-avatar",
											"aria-hidden": "true",
											children: t.account.initials || t.account.name.slice(0, 2).toUpperCase()
										}),
										/* @__PURE__ */ T.jsx("span", { children: t.account.name }),
										/* @__PURE__ */ T.jsx(bs, {
											size: 15,
											"aria-hidden": "true"
										})
									]
								}), /* @__PURE__ */ T.jsxs("div", {
									className: "command-menu-panel",
									role: "group",
									"aria-label": "Opciones de cuenta",
									children: [
										/* @__PURE__ */ T.jsx("p", {
											className: "command-menu-heading",
											children: t.account.plan || "Plan docente"
										}),
										/* @__PURE__ */ T.jsxs("button", {
											type: "button",
											className: "btn btn-ghost",
											onClick: (t) => {
												t.currentTarget.closest("details")?.removeAttribute("open"), e.openProfile();
											},
											children: [/* @__PURE__ */ T.jsx(Cu, {
												size: 17,
												"aria-hidden": "true"
											}), " Mi perfil"]
										}),
										/* @__PURE__ */ T.jsxs("button", {
											type: "button",
											className: "btn btn-ghost",
											onClick: (t) => {
												t.currentTarget.closest("details")?.removeAttribute("open"), e.showLegacy("home");
											},
											children: [/* @__PURE__ */ T.jsx(yc, {
												size: 17,
												"aria-hidden": "true"
											}), " Mi espacio"]
										}),
										/* @__PURE__ */ T.jsxs("button", {
											type: "button",
											className: "btn btn-ghost",
											onClick: (t) => {
												t.currentTarget.closest("details")?.removeAttribute("open"), e.openPlans();
											},
											children: [/* @__PURE__ */ T.jsx(au, {
												size: 17,
												"aria-hidden": "true"
											}), " Ver planes"]
										}),
										t.account.isAdmin && /* @__PURE__ */ T.jsxs("a", {
											className: "btn btn-ghost account-admin-link",
											href: "admin.html",
											children: [/* @__PURE__ */ T.jsx(tu, {
												size: 17,
												"aria-hidden": "true"
											}), " Panel Admin"]
										}),
										/* @__PURE__ */ T.jsxs("a", {
											className: "btn btn-ghost",
											href: "mailto:pabloclsa87@gmail.com",
											children: [/* @__PURE__ */ T.jsx(ol, {
												size: 17,
												"aria-hidden": "true"
											}), " Soporte"]
										}),
										/* @__PURE__ */ T.jsxs("button", {
											type: "button",
											className: "btn btn-ghost",
											onClick: (t) => {
												t.currentTarget.closest("details")?.removeAttribute("open"), e.signOut();
											},
											children: [/* @__PURE__ */ T.jsx(il, {
												size: 17,
												"aria-hidden": "true"
											}), " Cerrar sesión"]
										})
									]
								})]
							}) : /* @__PURE__ */ T.jsxs("button", {
								type: "button",
								className: "sl-account",
								onClick: () => e.signIn(),
								children: [/* @__PURE__ */ T.jsx(nl, { size: 18 }), /* @__PURE__ */ T.jsx("span", { children: t.account.name })]
							})
						]
					})
				]
			}), f ? /* @__PURE__ */ T.jsx(Ep, {}) : /* @__PURE__ */ T.jsxs(T.Fragment, { children: [/* @__PURE__ */ T.jsx("main", {
				className: "sl-main",
				ref: c,
				children: /* @__PURE__ */ T.jsxs("div", {
					className: "sl-page-width",
					children: [
						/* @__PURE__ */ T.jsxs("div", {
							className: "sl-page-heading",
							children: [/* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsx("h1", { children: t.linked ? "Sesión vinculada" : "Planificar una sesión" }), /* @__PURE__ */ T.jsx("p", { children: "Configura el contexto, selecciona los aprendizajes y revisa tu sesión." })] }), /* @__PURE__ */ T.jsxs("button", {
								className: "sl-advanced-link btn-alternate",
								type: "button",
								onClick: () => e.showLegacy("advanced"),
								children: [/* @__PURE__ */ T.jsx(P, { size: 17 }), /* @__PURE__ */ T.jsx("span", { children: "Modo avanzado" })]
							})]
						}),
						/* @__PURE__ */ T.jsx("nav", {
							className: "sl-stepper",
							"aria-label": "Pasos del generador",
							children: wp.map((e, t) => /* @__PURE__ */ T.jsxs("button", {
								type: "button",
								className: `sl-step ${n === t ? "current" : t < n ? "done" : ""}`,
								"aria-current": n === t ? "step" : void 0,
								onClick: () => u(t),
								children: [/* @__PURE__ */ T.jsx("span", {
									className: "sl-step-number",
									children: t < n ? /* @__PURE__ */ T.jsx(gs, { size: 18 }) : t + 1
								}), /* @__PURE__ */ T.jsx("strong", { children: e })]
							}, e))
						}),
						o && /* @__PURE__ */ T.jsx("div", {
							className: "sl-notice",
							role: "alert",
							children: o
						}),
						/* @__PURE__ */ T.jsxs("div", {
							className: "sl-content-grid",
							children: [/* @__PURE__ */ T.jsxs("div", {
								className: "sl-step-content",
								children: [n === 0 ? /* @__PURE__ */ T.jsx(vp, {
									state: t,
									bridge: e,
									errors: i
								}) : n === 1 ? /* @__PURE__ */ T.jsx(xp, {
									state: t,
									bridge: e
								}) : /* @__PURE__ */ T.jsx(Sp, {
									state: t,
									bridge: e
								}), /* @__PURE__ */ T.jsxs("div", {
									className: "sl-trust-line",
									children: [/* @__PURE__ */ T.jsx(lc, { size: 15 }), /* @__PURE__ */ T.jsx("span", { children: t.hasDocument ? "Tus cambios se guardan con el documento." : "Podrás guardar y exportar tu sesión cuando esté generada." })]
								})]
							}), /* @__PURE__ */ T.jsx(Cp, { state: t })]
						})
					]
				})
			}), /* @__PURE__ */ T.jsx("footer", {
				className: "sl-footer",
				children: /* @__PURE__ */ T.jsxs("div", { children: [
					/* @__PURE__ */ T.jsxs("button", {
						type: "button",
						className: "sl-back-button btn-secondary",
						onClick: () => u(n - 1),
						disabled: n === 0 || t.busy,
						children: [/* @__PURE__ */ T.jsx(is, { size: 18 }), "Anterior"]
					}),
					/* @__PURE__ */ T.jsxs("span", {
						className: "sl-footer-status",
						children: [/* @__PURE__ */ T.jsxs("span", { children: [
							"PASO ",
							n + 1,
							" DE 3"
						] }), /* @__PURE__ */ T.jsx("strong", { children: t.busy ? "Preparando tu sesión…" : wp[n] })]
					}),
					/* @__PURE__ */ T.jsx("button", {
						type: "button",
						className: "sl-primary-button",
						disabled: t.busy,
						onClick: () => n === 2 ? void d() : u(n + 1),
						children: t.busy ? /* @__PURE__ */ T.jsxs(T.Fragment, { children: [/* @__PURE__ */ T.jsx(el, {
							size: 19,
							className: "sl-spin"
						}), "Generando…"] }) : n === 2 ? /* @__PURE__ */ T.jsxs(T.Fragment, { children: [/* @__PURE__ */ T.jsx(au, { size: 19 }), "Generar mi sesión"] }) : /* @__PURE__ */ T.jsxs(T.Fragment, { children: ["Continuar", /* @__PURE__ */ T.jsx(os, { size: 19 })] })
					})
				] })
			})] })]
		})]
	})] });
}
function Ep() {
	let e = v.useRef(null);
	return v.useLayoutEffect(() => {
		let t = document.getElementById("planning-dialog");
		if (!t || !e.current) return;
		let n = t.parentNode, r = t.nextSibling;
		e.current.appendChild(t);
		let i = t.querySelector("#planning-title");
		return i?.setAttribute("tabindex", "-1"), i?.focus({ preventScroll: !0 }), () => {
			n.insertBefore(t, r?.parentNode === n ? r : null);
		};
	}, []), /* @__PURE__ */ T.jsx("div", {
		className: "sl-planning-surface",
		ref: e
	});
}
function em() {
	return /* @__PURE__ */ T.jsx("img", {
		className: "sl-brand-logo",
		src: "assets/favicon.svg",
		alt: "",
		width: 40,
		height: 40
	});
}
function B() {
	return /* @__PURE__ */ T.jsxs(Sa, { children: [/* @__PURE__ */ T.jsx(wa, {
		asChild: !0,
		children: /* @__PURE__ */ T.jsx("button", {
			className: "sl-icon-button",
			type: "button",
			"aria-label": "Ayuda del generador",
			children: /* @__PURE__ */ T.jsx(Es, { size: 20 })
		})
	}), /* @__PURE__ */ T.jsxs(to, {
		container: document.getElementById("react-preview-root"),
		children: [/* @__PURE__ */ T.jsx(ro, { className: "sl-dialog-overlay" }), /* @__PURE__ */ T.jsxs(so, {
			className: "sl-help-dialog",
			children: [
				/* @__PURE__ */ T.jsx(ho, {
					className: "sl-drawer-close",
					"aria-label": "Cerrar ayuda",
					children: /* @__PURE__ */ T.jsx(nd, { size: 21 })
				}),
				/* @__PURE__ */ T.jsx("span", {
					className: "sl-help-symbol",
					children: /* @__PURE__ */ T.jsx(au, { size: 29 })
				}),
				/* @__PURE__ */ T.jsx(fo, { children: "Ayuda del generador" }),
				/* @__PURE__ */ T.jsx(po, { children: "El generador te acompaña en tres pasos. Tú mantienes las decisiones pedagógicas." }),
				/* @__PURE__ */ T.jsxs("ol", { children: [
					/* @__PURE__ */ T.jsxs("li", { children: [/* @__PURE__ */ T.jsx("strong", { children: "Datos." }), " Define grupo, tema y tiempo."] }),
					/* @__PURE__ */ T.jsxs("li", { children: [/* @__PURE__ */ T.jsx("strong", { children: "Aprendizajes." }), " Revisa las referencias y aporta tus propuestas."] }),
					/* @__PURE__ */ T.jsxs("li", { children: [/* @__PURE__ */ T.jsx("strong", { children: "Revisar y generar." }), " Ajusta las opciones y crea la sesión con tu cuenta."] })
				] }),
				/* @__PURE__ */ T.jsx("p", { children: "La disponibilidad curricular varía por nivel. La generación requiere una cuenta y créditos; revisa siempre el resultado antes de compartirlo." }),
				/* @__PURE__ */ T.jsxs("a", {
					className: "sl-help-support",
					href: "mailto:pabloclsa87@gmail.com",
					children: [/* @__PURE__ */ T.jsx(ol, {
						size: 18,
						"aria-hidden": "true"
					}), " Contactar con soporte"]
				})
			]
		})]
	})] });
}
// react-ui/src/surfaces/Icons.tsx
function tm() {
	return /* @__PURE__ */ T.jsxs(T.Fragment, { children: [
		" ",
		/* @__PURE__ */ T.jsxs("svg", {
			className: "ui-icon-sprite",
			"aria-hidden": "true",
			style: {
				display: "none",
				position: "absolute",
				width: "0",
				height: "0"
			},
			children: [
				"\n",
				/* @__PURE__ */ T.jsxs("symbol", {
					id: "icon-edit",
					viewBox: "0 0 24 24",
					children: [/* @__PURE__ */ T.jsx("path", { d: "M12 20h9" }), /* @__PURE__ */ T.jsx("path", { d: "M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" })]
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("symbol", {
					id: "icon-eye",
					viewBox: "0 0 24 24",
					children: [/* @__PURE__ */ T.jsx("path", { d: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" }), /* @__PURE__ */ T.jsx("circle", {
						cx: "12",
						cy: "12",
						r: "3"
					})]
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("symbol", {
					id: "icon-file",
					viewBox: "0 0 24 24",
					children: [/* @__PURE__ */ T.jsx("path", { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" }), /* @__PURE__ */ T.jsx("path", { d: "M14 2v6h6M8 13h8M8 17h6" })]
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("symbol", {
					id: "icon-download",
					viewBox: "0 0 24 24",
					children: [/* @__PURE__ */ T.jsx("path", { d: "M12 3v12m0 0 4-4m-4 4-4-4" }), /* @__PURE__ */ T.jsx("path", { d: "M4 18v2h16v-2" })]
				}),
				"\n",
				/* @__PURE__ */ T.jsx("symbol", {
					id: "icon-menu",
					viewBox: "0 0 24 24",
					children: /* @__PURE__ */ T.jsx("path", { d: "M4 6h16M4 12h16M4 18h16" })
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("symbol", {
					id: "icon-sparkles",
					viewBox: "0 0 24 24",
					children: [/* @__PURE__ */ T.jsx("path", { d: "m12 3-1.4 3.6L7 8l3.6 1.4L12 13l1.4-3.6L17 8l-3.6-1.4Z" }), /* @__PURE__ */ T.jsx("path", { d: "m19 14-.9 2.1L16 17l2.1.9L19 20l.9-2.1L22 17l-2.1-.9ZM5 14l-.7 1.3L3 16l1.3.7L5 18l.7-1.3L7 16l-1.3-.7Z" })]
				}),
				"\n",
				/* @__PURE__ */ T.jsx("symbol", {
					id: "icon-building",
					viewBox: "0 0 24 24",
					children: /* @__PURE__ */ T.jsx("path", { d: "M3 21h18M6 21V4h12v17M9 8h2m2 0h2m-6 4h2m2 0h2m-6 4h2m2 0h2" })
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("symbol", {
					id: "icon-target",
					viewBox: "0 0 24 24",
					children: [
						/* @__PURE__ */ T.jsx("circle", {
							cx: "12",
							cy: "12",
							r: "9"
						}),
						/* @__PURE__ */ T.jsx("circle", {
							cx: "12",
							cy: "12",
							r: "5"
						}),
						/* @__PURE__ */ T.jsx("circle", {
							cx: "12",
							cy: "12",
							r: "1"
						})
					]
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("symbol", {
					id: "icon-users",
					viewBox: "0 0 24 24",
					children: [
						/* @__PURE__ */ T.jsx("path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }),
						/* @__PURE__ */ T.jsx("circle", {
							cx: "9",
							cy: "7",
							r: "4"
						}),
						/* @__PURE__ */ T.jsx("path", { d: "M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" })
					]
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("symbol", {
					id: "icon-save",
					viewBox: "0 0 24 24",
					children: [/* @__PURE__ */ T.jsx("path", { d: "M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z" }), /* @__PURE__ */ T.jsx("path", { d: "M17 21v-8H7v8M7 3v5h8" })]
				}),
				"\n",
				/* @__PURE__ */ T.jsx("symbol", {
					id: "icon-folder",
					viewBox: "0 0 24 24",
					children: /* @__PURE__ */ T.jsx("path", { d: "M3 6h7l2 2h9v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" })
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("symbol", {
					id: "icon-upload",
					viewBox: "0 0 24 24",
					children: [/* @__PURE__ */ T.jsx("path", { d: "M12 16V4m0 0-4 4m4-4 4 4" }), /* @__PURE__ */ T.jsx("path", { d: "M4 18v2h16v-2" })]
				}),
				"\n",
				/* @__PURE__ */ T.jsx("symbol", {
					id: "icon-close",
					viewBox: "0 0 24 24",
					children: /* @__PURE__ */ T.jsx("path", { d: "M6 6l12 12M18 6 6 18" })
				}),
				"\n",
				/* @__PURE__ */ T.jsx("symbol", {
					id: "icon-check",
					viewBox: "0 0 24 24",
					children: /* @__PURE__ */ T.jsx("path", { d: "m5 12 4 4L19 6" })
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("symbol", {
					id: "icon-user",
					viewBox: "0 0 24 24",
					children: [/* @__PURE__ */ T.jsx("circle", {
						cx: "12",
						cy: "8",
						r: "4"
					}), /* @__PURE__ */ T.jsx("path", { d: "M4 21a8 8 0 0 1 16 0" })]
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("symbol", {
					id: "icon-shield",
					viewBox: "0 0 24 24",
					children: [/* @__PURE__ */ T.jsx("path", { d: "M12 3 4 6v5c0 5 3.4 8.5 8 10 4.6-1.5 8-5 8-10V6Z" }), /* @__PURE__ */ T.jsx("path", { d: "m9 12 2 2 4-4" })]
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("symbol", {
					id: "icon-logout",
					viewBox: "0 0 24 24",
					children: [/* @__PURE__ */ T.jsx("path", { d: "M10 17l5-5-5-5M15 12H3" }), /* @__PURE__ */ T.jsx("path", { d: "M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5" })]
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("symbol", {
					id: "icon-chat",
					viewBox: "0 0 24 24",
					children: [/* @__PURE__ */ T.jsx("path", { d: "M21 15a4 4 0 0 1-4 4H8l-5 3 1.5-5A8 8 0 1 1 21 15Z" }), /* @__PURE__ */ T.jsx("path", { d: "M8 12h.01M12 12h.01M16 12h.01" })]
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("symbol", {
					id: "icon-sliders",
					viewBox: "0 0 24 24",
					children: [
						/* @__PURE__ */ T.jsx("path", { d: "M4 6h10M18 6h2M4 12h3M11 12h9M4 18h7M15 18h5" }),
						/* @__PURE__ */ T.jsx("circle", {
							cx: "16",
							cy: "6",
							r: "2"
						}),
						/* @__PURE__ */ T.jsx("circle", {
							cx: "9",
							cy: "12",
							r: "2"
						}),
						/* @__PURE__ */ T.jsx("circle", {
							cx: "13",
							cy: "18",
							r: "2"
						})
					]
				}),
				"\n",
				/* @__PURE__ */ T.jsx("symbol", {
					id: "icon-trash",
					viewBox: "0 0 24 24",
					children: /* @__PURE__ */ T.jsx("path", { d: "M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 10v7M14 10v7" })
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("symbol", {
					id: "icon-image",
					viewBox: "0 0 24 24",
					children: [
						/* @__PURE__ */ T.jsx("rect", {
							x: "3",
							y: "4",
							width: "18",
							height: "16",
							rx: "2"
						}),
						/* @__PURE__ */ T.jsx("circle", {
							cx: "9",
							cy: "10",
							r: "2"
						}),
						/* @__PURE__ */ T.jsx("path", { d: "m21 15-5-5L5 20" })
					]
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("symbol", {
					id: "icon-refresh",
					viewBox: "0 0 24 24",
					children: [/* @__PURE__ */ T.jsx("path", { d: "M20 7h-5V2M4 17h5v5" }), /* @__PURE__ */ T.jsx("path", { d: "M6.1 7a8 8 0 0 1 13.5-1.5L20 7M4 17l.4 1.5A8 8 0 0 0 17.9 17" })]
				}),
				"\n",
				/* @__PURE__ */ T.jsx("symbol", {
					id: "icon-plus",
					viewBox: "0 0 24 24",
					children: /* @__PURE__ */ T.jsx("path", { d: "M12 5v14M5 12h14" })
				}),
				"\n",
				/* @__PURE__ */ T.jsx("symbol", {
					id: "icon-minus",
					viewBox: "0 0 24 24",
					children: /* @__PURE__ */ T.jsx("path", { d: "M5 12h14" })
				}),
				"\n",
				/* @__PURE__ */ T.jsx("symbol", {
					id: "icon-arrow-right",
					viewBox: "0 0 24 24",
					children: /* @__PURE__ */ T.jsx("path", { d: "M5 12h14M13 6l6 6-6 6" })
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("symbol", {
					id: "icon-alert",
					viewBox: "0 0 24 24",
					children: [/* @__PURE__ */ T.jsx("path", { d: "M10.3 3.7 2.5 17.2A2 2 0 0 0 4.2 20h15.6a2 2 0 0 0 1.7-2.8L13.7 3.7a2 2 0 0 0-3.4 0Z" }), /* @__PURE__ */ T.jsx("path", { d: "M12 9v4M12 17h.01" })]
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("symbol", {
					id: "icon-undo",
					viewBox: "0 0 24 24",
					children: [/* @__PURE__ */ T.jsx("path", { d: "m9 7-5 5 5 5" }), /* @__PURE__ */ T.jsx("path", { d: "M20 17a7 7 0 0 0-7-7H4" })]
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("symbol", {
					id: "icon-redo",
					viewBox: "0 0 24 24",
					children: [/* @__PURE__ */ T.jsx("path", { d: "m15 7 5 5-5 5" }), /* @__PURE__ */ T.jsx("path", { d: "M4 17a7 7 0 0 1 7-7h9" })]
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("symbol", {
					id: "icon-list",
					viewBox: "0 0 24 24",
					children: [/* @__PURE__ */ T.jsx("path", { d: "M8 6h13M8 12h13M8 18h13" }), /* @__PURE__ */ T.jsx("path", { d: "M3 6h.01M3 12h.01M3 18h.01" })]
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("symbol", {
					id: "icon-clean",
					viewBox: "0 0 24 24",
					children: [/* @__PURE__ */ T.jsx("path", { d: "m4 18 8-8M14 3l7 7-9 9H5l-2-2 9-9Z" }), /* @__PURE__ */ T.jsx("path", { d: "m11 19 2 2M16 16l2 2M7 15l4 4" })]
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("symbol", {
					id: "icon-copy",
					viewBox: "0 0 24 24",
					children: [/* @__PURE__ */ T.jsx("rect", {
						width: "14",
						height: "14",
						x: "8",
						y: "8",
						rx: "2",
						ry: "2"
					}), /* @__PURE__ */ T.jsx("path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" })]
				}),
				"\n",
				/* @__PURE__ */ T.jsx("symbol", {
					id: "icon-expand",
					viewBox: "0 0 24 24",
					children: /* @__PURE__ */ T.jsx("path", { d: "m15 3 6 6m0-6h-6m6 0v6M9 21l-6-6m0 6h6m-6 0v-6" })
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("symbol", {
					id: "icon-theme",
					viewBox: "0 0 24 24",
					children: [
						/* @__PURE__ */ T.jsx("rect", {
							x: "3",
							y: "4",
							width: "18",
							height: "14",
							rx: "2"
						}),
						/* @__PURE__ */ T.jsx("path", { d: "M8 22h8M12 18v4" }),
						/* @__PURE__ */ T.jsx("path", { d: "M16.5 8.5a4 4 0 1 1-5-1 3.2 3.2 0 0 0 5 1Z" })
					]
				}),
				"\n",
				/* @__PURE__ */ T.jsx("symbol", {
					id: "icon-chevron-down",
					viewBox: "0 0 24 24",
					children: /* @__PURE__ */ T.jsx("path", { d: "m6 9 6 6 6-6" })
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("symbol", {
					id: "icon-mail",
					viewBox: "0 0 24 24",
					children: [/* @__PURE__ */ T.jsx("rect", {
						width: "20",
						height: "16",
						x: "2",
						y: "4",
						rx: "2"
					}), /* @__PURE__ */ T.jsx("path", { d: "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" })]
				}),
				"\n",
				/* @__PURE__ */ T.jsx("symbol", {
					id: "icon-whatsapp",
					viewBox: "0 0 24 24",
					children: /* @__PURE__ */ T.jsx("path", { d: "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.888 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.05 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" })
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("symbol", {
					id: "icon-globe",
					viewBox: "0 0 24 24",
					children: [
						/* @__PURE__ */ T.jsx("circle", {
							cx: "12",
							cy: "12",
							r: "10"
						}),
						/* @__PURE__ */ T.jsx("line", {
							x1: "2",
							y1: "12",
							x2: "22",
							y2: "12"
						}),
						/* @__PURE__ */ T.jsx("path", { d: "M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" })
					]
				}),
				"\n",
				/* @__PURE__ */ T.jsx("symbol", {
					id: "icon-heart",
					viewBox: "0 0 24 24",
					children: /* @__PURE__ */ T.jsx("path", { d: "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" })
				}),
				"\n"
			]
		}),
		"\n"
	] });
}
// react-ui/src/regions.tsx
var nm = /* @__PURE__ */ new Map(), rm = /* @__PURE__ */ new Set([
	"script",
	"iframe",
	"object",
	"embed",
	"base",
	"link",
	"meta",
	"style"
]), im = /* @__PURE__ */ new Set([
	"disabled",
	"hidden",
	"required",
	"multiple",
	"open",
	"readonly",
	"autofocus",
	"checked"
]), am = {
	class: "className",
	for: "htmlFor",
	tabindex: "tabIndex",
	readonly: "readOnly",
	autofocus: "autoFocus",
	colspan: "colSpan",
	rowspan: "rowSpan",
	maxlength: "maxLength",
	minlength: "minLength",
	contenteditable: "contentEditable",
	spellcheck: "spellCheck",
	autocomplete: "autoComplete",
	"stroke-width": "strokeWidth",
	"stroke-linecap": "strokeLinecap",
	"stroke-linejoin": "strokeLinejoin"
}, om = (e) => e.replace(/-([a-z])/g, (e, t) => t.toUpperCase());
function sm(e, t) {
	if (e.nodeType === Node.TEXT_NODE) return e.textContent;
	if (!(e instanceof Element) || rm.has(e.localName)) return null;
	let n = e.localName, r = { key: t };
	for (let { name: t, value: i } of Array.from(e.attributes)) if (!(t.startsWith("on") || [
		"srcdoc",
		"style",
		"selected"
	].includes(t))) {
		if ([
			"href",
			"src",
			"xlink:href",
			"action",
			"formaction"
		].includes(t)) {
			if (n === "use" && !/^#[\w-]+$/.test(i)) continue;
			try {
				let e = new URL(i, location.href).protocol;
				if (![
					"http:",
					"https:",
					"mailto:",
					"blob:"
				].includes(e) && !/^data:image\/(png|jpeg|webp|gif);base64,/i.test(i)) continue;
			} catch {
				continue;
			}
		}
		t === "value" && ["input", "textarea"].includes(n) ? r.defaultValue = i : t === "checked" ? r.defaultChecked = !0 : r[am[t] || t] = im.has(t) ? !0 : i;
	}
	if (e instanceof HTMLElement) {
		let t = {};
		for (let n of Array.from(e.style)) {
			let r = e.style.getPropertyValue(n);
			/(?:url\s*\(|expression\s*\(|javascript\s*:)/i.test(r) || (t[n.startsWith("--") ? n : om(n)] = r);
		}
		r.style = t;
	}
	if (n === "select") {
		let t = Array.from(e.querySelectorAll("option[selected]")).map((e) => e.getAttribute("value") || e.textContent || "");
		t.length && (r.defaultValue = r.multiple ? t : t[0]);
	}
	return n === "textarea" ? (r.defaultValue = e.textContent || "", v.createElement(n, r)) : [
		"input",
		"img",
		"br",
		"hr",
		"area",
		"col",
		"source",
		"wbr"
	].includes(n) ? v.createElement(n, r) : v.createElement(n, r, ...Array.from(e.childNodes, sm));
}
function cm(e, t) {
	for (let [t, n] of nm) t !== e && e.contains(t) && (n.root.unmount(), nm.delete(t));
	let n = nm.get(e);
	n || (n = {
		root: y.createRoot(e),
		revision: 0
	}, nm.set(e, n));
	let r = document.createElement("template");
	r.innerHTML = String(t);
	let i = Array.from(r.content.childNodes, sm), a = n;
	return et.flushSync(() => a.root.render(v.createElement(v.Fragment, { key: ++a.revision }, ...i))), t;
}
// react-ui/src/live.tsx
function lm(e) {
	let t = e, n = /* @__PURE__ */ new Set();
	return {
		get: () => t,
		server: () => e,
		subscribe: (e) => (n.add(e), () => n.delete(e)),
		set(e) {
			t = e, n.forEach((e) => e());
		}
	};
}
var um = lm([]), dm = lm({
	signedIn: !1,
	isAdmin: !1
}), fm = lm([]), pm = /* @__PURE__ */ new Map(), mm = 0, hm = (e) => {
	clearTimeout(pm.get(e)), pm.delete(e), fm.set(fm.get().filter((t) => t.id !== e));
};
function gm({ name: e }) {
	return /* @__PURE__ */ T.jsx("svg", {
		className: "ui-icon",
		"aria-hidden": "true",
		children: /* @__PURE__ */ T.jsx("use", { href: `#icon-${e}` })
	});
}
function _m() {
	let e = v.useSyncExternalStore(um.subscribe, um.get, um.server);
	return e.length ? /* @__PURE__ */ T.jsx(T.Fragment, { children: e.map((e) => /* @__PURE__ */ T.jsxs("article", {
		className: "home-session-item",
		children: [/* @__PURE__ */ T.jsxs("div", {
			className: "home-session-main",
			children: [/* @__PURE__ */ T.jsx("span", {
				className: "home-session-symbol",
				children: /* @__PURE__ */ T.jsx(gm, { name: "file" })
			}), /* @__PURE__ */ T.jsxs("div", {
				className: "home-session-copy",
				children: [/* @__PURE__ */ T.jsx("strong", { children: e.title }), /* @__PURE__ */ T.jsx("span", { children: e.description })]
			})]
		}), /* @__PURE__ */ T.jsxs("div", {
			className: "home-session-actions",
			children: [/* @__PURE__ */ T.jsx("time", {
				className: "home-session-date",
				dateTime: e.lastSaved,
				children: e.date
			}), /* @__PURE__ */ T.jsxs("button", {
				type: "button",
				className: "btn btn-secondary btn-sm home-open-session",
				"data-session-id": e.id,
				children: ["Abrir ", /* @__PURE__ */ T.jsx(gm, { name: "arrow-right" })]
			})]
		})]
	}, e.id)) }) : /* @__PURE__ */ T.jsxs("div", {
		className: "home-empty-sessions",
		children: [
			/* @__PURE__ */ T.jsx("span", { children: /* @__PURE__ */ T.jsx(gm, { name: "folder" }) }),
			/* @__PURE__ */ T.jsx("h3", { children: "Aún no tienes sesiones guardadas" }),
			/* @__PURE__ */ T.jsx("p", { children: "Las sesiones que guardes desde el editor aparecerán aquí." })
		]
	});
}
function vm() {
	let e = v.useSyncExternalStore(dm.subscribe, dm.get, dm.server);
	return e.signedIn ? /* @__PURE__ */ T.jsxs("div", {
		className: "user-menu-container",
		children: [e.isAdmin && /* @__PURE__ */ T.jsxs("a", {
			href: "admin.html",
			className: "btn btn-accent btn-sm",
			children: [/* @__PURE__ */ T.jsx(gm, { name: "shield" }), /* @__PURE__ */ T.jsx("span", {
				className: "auth-label",
				children: "Admin"
			})]
		}), /* @__PURE__ */ T.jsxs("button", {
			id: "btn-logout",
			className: "btn btn-ghost btn-sm",
			title: "Cerrar sesión",
			onClick: e.onLogout,
			children: [/* @__PURE__ */ T.jsx(gm, { name: "logout" }), /* @__PURE__ */ T.jsx("span", {
				className: "auth-label",
				children: "Salir"
			})]
		})]
	}) : /* @__PURE__ */ T.jsxs("button", {
		id: "btn-login-trigger",
		className: "btn btn-ghost btn-sm",
		"aria-label": "Iniciar sesión",
		onClick: e.onLogin,
		children: [/* @__PURE__ */ T.jsx(gm, { name: "user" }), /* @__PURE__ */ T.jsx("span", {
			className: "auth-label",
			children: "Iniciar sesión"
		})]
	});
}
function ym() {
	let e = v.useSyncExternalStore(fm.subscribe, fm.get, fm.server);
	v.useEffect(() => () => {
		pm.forEach(clearTimeout), pm.clear();
	}, []);
	let t = {
		success: "check",
		error: "close",
		info: "sparkles",
		warning: "alert"
	};
	return /* @__PURE__ */ T.jsx(T.Fragment, { children: e.map((e) => /* @__PURE__ */ T.jsxs("div", {
		className: `toast toast-${e.type}`,
		role: e.type === "error" ? "alert" : "status",
		onClick: () => hm(e.id),
		children: [
			/* @__PURE__ */ T.jsx("span", {
				className: "toast-icon",
				children: /* @__PURE__ */ T.jsx(gm, { name: t[e.type] || "sparkles" })
			}),
			/* @__PURE__ */ T.jsx("span", {
				className: "toast-msg",
				children: e.message
			}),
			/* @__PURE__ */ T.jsx("button", {
				type: "button",
				className: "btn btn-ghost btn-sm",
				"aria-label": "Cerrar aviso",
				onClick: () => hm(e.id),
				children: "×"
			})
		]
	}, e.id)) });
}
// react-ui/src/surfaces/AuthDialog.tsx
function bm() {
	return /* @__PURE__ */ T.jsxs(T.Fragment, { children: [
		" ",
		"\n",
		/* @__PURE__ */ T.jsxs("div", {
			id: "auth-modal",
			className: "load-modal hidden",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "auth-title",
			style: { zIndex: "9999" },
			children: [
				"\n",
				/* @__PURE__ */ T.jsxs("div", {
					className: "load-modal-content glass-card auth-premium-card",
					style: {
						maxWidth: "420px",
						padding: "2.5rem",
						textAlign: "center",
						position: "relative"
					},
					children: [
						"\n",
						"\n",
						/* @__PURE__ */ T.jsx("button", {
							id: "btn-close-auth",
							className: "btn btn-ghost btn-sm",
							"aria-label": "Cerrar",
							style: {
								position: "absolute",
								top: "1rem",
								right: "1rem",
								color: "var(--color-muted-foreground)"
							},
							children: /* @__PURE__ */ T.jsx("svg", {
								className: "ui-icon",
								"aria-hidden": "true",
								children: /* @__PURE__ */ T.jsx("use", { href: "#icon-close" })
							})
						}),
						"\n",
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							style: {
								marginBottom: "1.5rem",
								display: "flex",
								justifyContent: "center"
							},
							children: [
								"\n",
								/* @__PURE__ */ T.jsxs("div", {
									style: {
										background: "var(--color-card-surface)",
										border: "1px solid var(--color-border)",
										padding: "12px",
										borderRadius: "8px",
										display: "inline-flex",
										alignItems: "center",
										justifyContent: "center"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsxs("svg", {
											width: "42",
											height: "42",
											viewBox: "0 0 100 100",
											fill: "none",
											xmlns: "http://www.w3.org/2000/svg",
											"aria-hidden": "true",
											children: [
												"\n",
												/* @__PURE__ */ T.jsx("rect", {
													x: "2",
													y: "2",
													width: "96",
													height: "96",
													rx: "28",
													fill: "var(--color-primary)"
												}),
												"\n",
												/* @__PURE__ */ T.jsx("path", {
													d: "M55 22C42.5 22 36.5 30 36.5 35C36.5 37.5 38.5 39.5 41 39.5C43.5 39.5 45 37.5 45.5 35.5C46.2 33 49 28.5 54.5 28.5C60.5 28.5 63 32.5 63 36.5C63 42.5 56.5 44.5 51 46.5L42.5 49.5C36.5 51.5 34.5 57.5 34.5 63.5C34.5 72.5 43.5 78 54 78C66.5 78 72 70 72 65C72 62.5 70 60.5 67.5 60.5C65 60.5 63.5 62.5 63 64.5C62.3 67 59.5 71.5 54 71.5C47.5 71.5 45 67.5 45 63.5C45 57.5 51.5 55.5 57 53.5L65.5 50.5C71.5 48.5 73.5 42.5 73.5 36.5C73.5 27.5 65.5 22 55 22Z",
													fill: "var(--color-primary-foreground)"
												}),
												"\n",
												/* @__PURE__ */ T.jsx("path", {
													d: "M56 25L38 52H48L44 75L62 48H52L56 25Z",
													fill: "var(--color-primary-foreground)"
												}),
												"\n"
											]
										}),
										"\n"
									]
								}),
								"\n"
							]
						}),
						"\n",
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							className: "auth-tabs",
							children: [
								"\n",
								/* @__PURE__ */ T.jsx("button", {
									type: "button",
									id: "auth-tab-login",
									className: "auth-tab active",
									children: "Ingresar"
								}),
								"\n",
								/* @__PURE__ */ T.jsx("button", {
									type: "button",
									id: "auth-tab-register",
									className: "auth-tab",
									children: "Crear cuenta"
								}),
								"\n"
							]
						}),
						"\n",
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							className: "load-modal-header",
							style: { display: "none" },
							children: [
								"\n",
								/* @__PURE__ */ T.jsx("h3", {
									id: "auth-title",
									children: "Iniciar Sesión"
								}),
								"\n"
							]
						}),
						"\n",
						/* @__PURE__ */ T.jsx("p", {
							id: "auth-subtitle",
							style: { display: "none" }
						}),
						"\n",
						/* @__PURE__ */ T.jsxs("form", {
							id: "auth-form",
							autoComplete: "off",
							children: [
								"\n",
								/* @__PURE__ */ T.jsx("p", {
									id: "auth-recovery-description",
									className: "hidden",
									role: "status"
								}),
								"\n",
								"\n",
								/* @__PURE__ */ T.jsxs("div", {
									id: "auth-group-username",
									className: "form-group hidden",
									style: {
										textAlign: "left",
										marginBottom: "1rem"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("input", {
											type: "text",
											id: "auth-username",
											className: "auth-field",
											placeholder: "Apodo único (sin espacios)"
										}),
										"\n"
									]
								}),
								"\n",
								"\n",
								/* @__PURE__ */ T.jsxs("div", {
									className: "form-group",
									style: {
										textAlign: "left",
										marginBottom: "1rem"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("input", {
											type: "email",
											id: "auth-email",
											className: "auth-field",
											placeholder: "Correo electrónico",
											required: !0
										}),
										"\n"
									]
								}),
								"\n",
								"\n",
								/* @__PURE__ */ T.jsxs("div", {
									className: "form-group",
									style: {
										textAlign: "left",
										marginBottom: "1rem"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("input", {
											type: "password",
											id: "auth-password",
											className: "auth-field",
											placeholder: "Contraseña",
											required: !0
										}),
										"\n"
									]
								}),
								"\n",
								"\n",
								/* @__PURE__ */ T.jsxs("div", {
									id: "auth-group-confirm-password",
									className: "form-group hidden",
									style: {
										textAlign: "left",
										marginBottom: "1rem"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("input", {
											type: "password",
											id: "auth-confirm-password",
											className: "auth-field",
											placeholder: "Confirmar contraseña"
										}),
										"\n"
									]
								}),
								"\n",
								"\n",
								/* @__PURE__ */ T.jsxs("div", {
									id: "auth-group-terms",
									className: "form-group hidden",
									style: {
										textAlign: "left",
										marginBottom: "1.5rem",
										display: "flex",
										alignItems: "center",
										gap: "8px"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("input", {
											type: "checkbox",
											id: "auth-terms",
											style: {
												width: "16px",
												height: "16px",
												cursor: "pointer",
												accentColor: "var(--color-primary)",
												margin: "0"
											}
										}),
										"\n",
										/* @__PURE__ */ T.jsxs("label", {
											htmlFor: "auth-terms",
											style: {
												fontSize: "0.8rem",
												color: "var(--color-muted-foreground)",
												lineHeight: "1.3",
												cursor: "pointer",
												userSelect: "none"
											},
											children: [
												"\n                        Acepto los ",
												/* @__PURE__ */ T.jsx("a", {
													href: "#",
													style: {
														color: "var(--color-primary)",
														textDecoration: "none",
														fontWeight: "600",
														borderBottom: "1px dotted var(--color-primary)"
													},
													children: "Términos\n                            y Privacidad"
												}),
												"\n"
											]
										}),
										"\n"
									]
								}),
								"\n",
								"\n",
								/* @__PURE__ */ T.jsx("button", {
									type: "submit",
									id: "btn-submit-auth",
									className: "auth-submit-btn",
									children: "\n                    Iniciar Sesión\n                "
								}),
								"\n",
								/* @__PURE__ */ T.jsx("button", {
									type: "button",
									id: "btn-forgot-password",
									className: "btn btn-ghost",
									children: "Olvidé mi contraseña"
								}),
								"\n"
							]
						}),
						"\n",
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							style: { display: "none" },
							children: [
								"\n",
								/* @__PURE__ */ T.jsx("span", {
									id: "auth-toggle-text",
									children: "¿No tienes una cuenta?"
								}),
								"\n",
								/* @__PURE__ */ T.jsx("a", {
									href: "#",
									id: "auth-toggle-mode",
									children: "Créala aquí"
								}),
								"\n"
							]
						}),
						"\n",
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							style: { marginTop: "0.5rem" },
							children: [
								"\n",
								/* @__PURE__ */ T.jsx("button", {
									type: "button",
									id: "btn-cancel-auth",
									className: "auth-cancel-btn",
									style: {
										background: "none",
										border: "none",
										color: "var(--color-muted-foreground)",
										fontSize: "0.9rem",
										cursor: "pointer",
										transition: "color 0.2s"
									},
									children: "Cancelar"
								}),
								"\n"
							]
						}),
						"\n"
					]
				}),
				"\n"
			]
		}),
		"\n"
	] });
}
// react-ui/src/surfaces/ConfirmDialogSurface.tsx
function xm() {
	return /* @__PURE__ */ T.jsxs(T.Fragment, { children: [
		" ",
		"\n",
		/* @__PURE__ */ T.jsxs("dialog", {
			id: "confirm-dialog",
			className: "confirm-overlay hidden",
			"aria-labelledby": "confirm-title",
			"aria-describedby": "confirm-message",
			children: [
				"\n",
				/* @__PURE__ */ T.jsxs("div", {
					className: "confirm-card glass-card",
					children: [
						"\n",
						/* @__PURE__ */ T.jsx("div", {
							className: "confirm-icon",
							children: /* @__PURE__ */ T.jsx("svg", {
								className: "ui-icon",
								"aria-hidden": "true",
								children: /* @__PURE__ */ T.jsx("use", { href: "#icon-alert" })
							})
						}),
						"\n",
						/* @__PURE__ */ T.jsx("h3", {
							id: "confirm-title",
							children: "¿Estás seguro?"
						}),
						"\n",
						/* @__PURE__ */ T.jsx("p", {
							id: "confirm-message",
							children: "Esta acción no se puede deshacer."
						}),
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							className: "confirm-actions",
							children: [
								"\n",
								/* @__PURE__ */ T.jsx("button", {
									id: "confirm-cancel",
									className: "btn btn-ghost",
									children: "Cancelar"
								}),
								"\n",
								/* @__PURE__ */ T.jsx("button", {
									id: "confirm-deny",
									className: "btn btn-warning hidden",
									children: "No Guardar"
								}),
								"\n",
								/* @__PURE__ */ T.jsx("button", {
									id: "confirm-accept",
									className: "btn btn-danger",
									children: "Confirmar"
								}),
								"\n"
							]
						}),
						"\n"
					]
				}),
				"\n"
			]
		}),
		"\n"
	] });
}
// react-ui/src/surfaces/EngineRequired.tsx
function Sm() {
	return /* @__PURE__ */ T.jsxs(T.Fragment, { children: [
		" ",
		"\n",
		/* @__PURE__ */ T.jsxs("div", {
			id: "engine-required-modal",
			className: "pdf-guide-overlay hidden",
			children: [
				"\n",
				/* @__PURE__ */ T.jsxs("div", {
					className: "pdf-guide-card glass-card",
					style: { maxWidth: "420px" },
					children: [
						"\n",
						/* @__PURE__ */ T.jsx("button", {
							id: "engine-modal-close",
							className: "pdf-guide-close",
							title: "Cerrar",
							"aria-label": "Cerrar",
							children: "×"
						}),
						"\n",
						/* @__PURE__ */ T.jsx("div", {
							className: "pdf-guide-icon",
							style: {
								color: "#f59e0b",
								marginBottom: "10px"
							},
							children: /* @__PURE__ */ T.jsx("svg", {
								className: "ui-icon",
								"aria-hidden": "true",
								children: /* @__PURE__ */ T.jsx("use", { href: "#icon-alert" })
							})
						}),
						"\n",
						/* @__PURE__ */ T.jsx("h3", {
							className: "pdf-guide-title",
							children: "Motor Local Requerido"
						}),
						"\n",
						/* @__PURE__ */ T.jsx("p", {
							className: "pdf-guide-subtitle",
							style: {
								marginBottom: "15px",
								fontSize: "0.9rem"
							},
							children: "\n                La exportación nativa a **Microsoft Word (.docx)** con formato premium no está disponible sin vincular el motor local.\n            "
						}),
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							style: {
								background: "rgba(245, 158, 11, 0.06)",
								border: "1px solid rgba(245, 158, 11, 0.2)",
								borderRadius: "8px",
								padding: "12px",
								textAlign: "left",
								marginBottom: "18px",
								fontSize: "0.82rem",
								lineHeight: "1.4",
								color: "#fef08a"
							},
							children: [
								"\n                Para compilar y descargar un documento de Word limpio y editable con membretes de UGEL/MINEDU integrados, debes descargar e iniciar la aplicación ",
								/* @__PURE__ */ T.jsx("strong", { children: "pablitopyhost.exe" }),
								" en tu PC.\n            "
							]
						}),
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							style: {
								display: "flex",
								flexDirection: "column",
								gap: "8px"
							},
							children: [
								"\n",
								/* @__PURE__ */ T.jsxs("a", {
									href: "https://descargas.sypablitodp.site",
									target: "_blank",
									rel: "noopener noreferrer",
									className: "btn btn-primary",
									style: {
										textDecoration: "none",
										padding: "10px",
										textAlign: "center"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("svg", {
											className: "ui-icon",
											"aria-hidden": "true",
											children: /* @__PURE__ */ T.jsx("use", { href: "#icon-download" })
										}),
										" Descargar Motor Local (.exe)\n                "
									]
								}),
								"\n",
								/* @__PURE__ */ T.jsx("button", {
									id: "engine-modal-cancel",
									className: "btn btn-ghost",
									style: { padding: "8px" },
									children: "Cancelar"
								}),
								"\n"
							]
						}),
						"\n"
					]
				}),
				"\n"
			]
		}),
		"\n"
	] });
}
// react-ui/src/surfaces/PdfGuide.tsx
function Cm() {
	return /* @__PURE__ */ T.jsxs(T.Fragment, { children: [
		" ",
		"\n",
		/* @__PURE__ */ T.jsxs("div", {
			id: "pdf-guide-modal",
			className: "pdf-guide-overlay hidden",
			children: [
				"\n",
				/* @__PURE__ */ T.jsxs("div", {
					className: "pdf-guide-card glass-card",
					children: [
						"\n",
						/* @__PURE__ */ T.jsx("button", {
							id: "pdf-guide-close",
							className: "pdf-guide-close",
							title: "Cerrar",
							"aria-label": "Cerrar",
							children: "×"
						}),
						"\n",
						/* @__PURE__ */ T.jsx("div", {
							className: "pdf-guide-icon",
							children: /* @__PURE__ */ T.jsx("svg", {
								className: "ui-icon",
								"aria-hidden": "true",
								children: /* @__PURE__ */ T.jsx("use", { href: "#icon-file" })
							})
						}),
						"\n",
						/* @__PURE__ */ T.jsx("h3", {
							className: "pdf-guide-title",
							children: "Exportar Sesión como PDF"
						}),
						"\n",
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							className: "pdf-guide-warning-badge",
							style: {
								background: "rgba(245, 158, 11, 0.1)",
								border: "1px solid rgba(245, 158, 11, 0.25)",
								color: "#eab308",
								padding: "8px 12px",
								borderRadius: "8px",
								fontSize: "0.82rem",
								fontWeight: "600",
								marginBottom: "12px",
								textAlign: "center",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								gap: "6px"
							},
							children: [
								"\n",
								/* @__PURE__ */ T.jsx("svg", {
									className: "ui-icon",
									"aria-hidden": "true",
									children: /* @__PURE__ */ T.jsx("use", { href: "#icon-alert" })
								}),
								" Motor Local Desconectado: Se usará la impresión de Windows\n            "
							]
						}),
						"\n",
						/* @__PURE__ */ T.jsx("p", {
							className: "pdf-guide-subtitle",
							children: "Para obtener un PDF de calidad con el navegador, sigue estos pasos:"
						}),
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							className: "pdf-guide-steps",
							children: [
								"\n",
								/* @__PURE__ */ T.jsxs("div", {
									className: "pdf-guide-step",
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("span", {
											className: "step-number",
											children: "1"
										}),
										"\n",
										/* @__PURE__ */ T.jsxs("div", {
											className: "step-content",
											children: [
												"\n",
												/* @__PURE__ */ T.jsx("strong", { children: "Destino" }),
												"\n",
												/* @__PURE__ */ T.jsxs("span", { children: ["Selecciona ", /* @__PURE__ */ T.jsx("em", { children: "\"Guardar como PDF\"" })] }),
												"\n"
											]
										}),
										"\n"
									]
								}),
								"\n",
								/* @__PURE__ */ T.jsxs("div", {
									className: "pdf-guide-step",
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("span", {
											className: "step-number",
											children: "2"
										}),
										"\n",
										/* @__PURE__ */ T.jsxs("div", {
											className: "step-content",
											children: [
												"\n",
												/* @__PURE__ */ T.jsx("strong", { children: "Más opciones" }),
												"\n",
												/* @__PURE__ */ T.jsxs("span", { children: [
													"Activa ",
													/* @__PURE__ */ T.jsx("em", { children: "\"Gráficos de fondo\"" }),
													" (para conservar colores)"
												] }),
												"\n"
											]
										}),
										"\n"
									]
								}),
								"\n",
								/* @__PURE__ */ T.jsxs("div", {
									className: "pdf-guide-step",
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("span", {
											className: "step-number",
											children: "3"
										}),
										"\n",
										/* @__PURE__ */ T.jsxs("div", {
											className: "step-content",
											children: [
												"\n",
												/* @__PURE__ */ T.jsx("strong", { children: "Cabeceras" }),
												"\n",
												/* @__PURE__ */ T.jsxs("span", { children: [
													"Desactiva ",
													/* @__PURE__ */ T.jsx("em", { children: "\"Cabeceras y pies de página\"" }),
													" (para limpiar URLs)"
												] }),
												"\n"
											]
										}),
										"\n"
									]
								}),
								"\n"
							]
						}),
						"\n",
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							className: "pdf-premium-ad-box",
							style: {
								background: "var(--color-card-surface)",
								border: "1px dashed rgba(6, 182, 212, 0.3)",
								borderRadius: "8px",
								padding: "15px",
								margin: "15px 0",
								textAlign: "left"
							},
							children: [
								"\n",
								/* @__PURE__ */ T.jsxs("div", {
									style: {
										display: "flex",
										alignItems: "center",
										gap: "8px",
										color: "#06b6d4",
										fontWeight: "600",
										fontSize: "0.9rem",
										marginBottom: "6px"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("svg", {
											className: "ui-icon",
											"aria-hidden": "true",
											children: /* @__PURE__ */ T.jsx("use", { href: "#icon-sparkles" })
										}),
										" ¡Recomendado: Exportación Premium Directa!\n                "
									]
								}),
								"\n",
								/* @__PURE__ */ T.jsx("p", {
									style: {
										fontSize: "0.8rem",
										color: "#94a3b8",
										lineHeight: "1.4",
										marginBottom: "10px"
									},
									children: "\n                    Para descargas automáticas inmediatas con paginado físico A4 perfecto y archivos Word (.docx) nativos editables de Office, descarga e inicia el motor.\n                "
								}),
								"\n",
								/* @__PURE__ */ T.jsxs("a", {
									href: "https://descargas.sypablitodp.site",
									target: "_blank",
									rel: "noopener noreferrer",
									className: "btn btn-primary",
									style: {
										display: "inline-flex",
										alignItems: "center",
										justifyContent: "center",
										width: "100%",
										fontSize: "0.85rem",
										fontWeight: "600",
										textDecoration: "none",
										padding: "8px 14px"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("svg", {
											className: "ui-icon",
											"aria-hidden": "true",
											children: /* @__PURE__ */ T.jsx("use", { href: "#icon-download" })
										}),
										" Descargar Motor Local (.exe)\n                "
									]
								}),
								"\n"
							]
						}),
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							className: "pdf-guide-actions",
							children: [
								"\n",
								/* @__PURE__ */ T.jsx("button", {
									id: "pdf-guide-cancel",
									className: "btn btn-ghost",
									children: "Cancelar"
								}),
								"\n",
								/* @__PURE__ */ T.jsxs("button", {
									id: "pdf-guide-proceed",
									className: "btn btn-primary pdf-guide-proceed-btn",
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("svg", {
											className: "ui-icon",
											"aria-hidden": "true",
											children: /* @__PURE__ */ T.jsx("use", { href: "#icon-file" })
										}),
										" Abrir Impresora\n                "
									]
								}),
								"\n"
							]
						}),
						"\n"
					]
				}),
				"\n"
			]
		}),
		"\n"
	] });
}
// react-ui/src/surfaces/TermsDialog.tsx
function wm() {
	return /* @__PURE__ */ T.jsxs(T.Fragment, { children: [
		" ",
		"\n",
		/* @__PURE__ */ T.jsxs("div", {
			id: "terms-modal",
			className: "load-modal hidden",
			style: { zIndex: "10000" },
			children: [
				"\n",
				/* @__PURE__ */ T.jsxs("div", {
					className: "load-modal-content glass-card",
					style: {
						maxWidth: "720px",
						padding: "2rem",
						textAlign: "left",
						maxHeight: "85vh",
						overflowY: "auto"
					},
					children: [
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							className: "load-modal-header",
							style: {
								borderBottom: "1px solid var(--border)",
								paddingBottom: "0.75rem",
								marginBottom: "1.25rem",
								display: "flex",
								justifyContent: "space-between",
								alignItems: "center"
							},
							children: [
								"\n",
								/* @__PURE__ */ T.jsxs("div", {
									style: {
										display: "flex",
										alignItems: "center",
										gap: "0.6rem"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("svg", {
											className: "ui-icon",
											style: {
												color: "var(--accent)",
												width: "22px",
												height: "22px"
											},
											"aria-hidden": "true",
											children: /* @__PURE__ */ T.jsx("use", { href: "#icon-shield" })
										}),
										"\n",
										/* @__PURE__ */ T.jsx("h3", {
											style: {
												fontSize: "1.2rem",
												fontWeight: "800",
												color: "var(--color-foreground)",
												margin: "0"
											},
											children: "\n                        Términos, Condiciones de Uso y Políticas de Privacidad — Space Lab\n                    "
										}),
										"\n"
									]
								}),
								"\n",
								/* @__PURE__ */ T.jsx("button", {
									id: "btn-close-terms",
									className: "btn btn-ghost btn-sm",
									style: {
										fontSize: "1.1rem",
										padding: "4px 8px"
									},
									"aria-label": "Cerrar",
									children: /* @__PURE__ */ T.jsx("svg", {
										className: "ui-icon",
										"aria-hidden": "true",
										children: /* @__PURE__ */ T.jsx("use", { href: "#icon-close" })
									})
								}),
								"\n"
							]
						}),
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							style: {
								fontSize: "0.85rem",
								lineHeight: "1.6",
								color: "var(--text-primary)",
								display: "flex",
								flexDirection: "column",
								gap: "1.1rem"
							},
							children: [
								"\n",
								/* @__PURE__ */ T.jsxs("div", {
									style: {
										background: "rgba(0, 210, 255, 0.06)",
										border: "1px solid rgba(0, 210, 255, 0.2)",
										borderRadius: "8px",
										padding: "0.85rem 1rem",
										fontSize: "0.82rem"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("strong", { children: "Última actualización: Octubre de 2026" }),
										" | Versión del Sistema: ",
										/* @__PURE__ */ T.jsx("strong", { children: "Space Lab 2.0 (Motor v1.4.1)" }),
										/* @__PURE__ */ T.jsx("br", {}),
										"\n                    Desarrollado y operado por ",
										/* @__PURE__ */ T.jsx("strong", { children: "Samuel Y. Pablo Claudio (pablitodp)" }),
										" — Huánuco, Perú.\n                "
									]
								}),
								"\n",
								/* @__PURE__ */ T.jsxs("p", { children: [
									"Bienvenido a ",
									/* @__PURE__ */ T.jsx("strong", { children: "Space Lab" }),
									" (",
									/* @__PURE__ */ T.jsx("code", { children: "sesiones.sypablitodp.site" }),
									"). Esta plataforma de asistencia pedagógica, planificación curricular y exportación documental está diseñada para facilitar el trabajo técnico-pedagógico de los docentes de Educación Básica Regular (Inicial, Primaria y Secundaria) del Perú. Al acceder, registrarte y utilizar nuestros servicios, aceptas en su totalidad los siguientes Términos y Condiciones y la Política de Privacidad conforme a la legislación vigente de la República del Perú."
								] }),
								"\n",
								/* @__PURE__ */ T.jsxs("h4", {
									style: {
										color: "var(--accent)",
										fontWeight: "700",
										marginTop: "0.5rem",
										display: "flex",
										alignItems: "center",
										gap: "0.4rem"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("svg", {
											className: "ui-icon",
											"aria-hidden": "true",
											children: /* @__PURE__ */ T.jsx("use", { href: "#icon-user" })
										}),
										"\n                    1. REGISTRO, SEGURIDAD Y AUTENTICACIÓN\n                "
									]
								}),
								"\n",
								/* @__PURE__ */ T.jsx("p", { children: "El registro en Space Lab es de carácter personal e intransferible. El usuario es responsable de mantener la confidencialidad de sus credenciales. La plataforma utiliza infraestructura segura en la nube (Supabase Auth) con contraseñas encriptadas mediante algoritmos criptográficos robustos y políticas de seguridad a nivel de fila (Row Level Security - RLS). Cada docente tiene acceso exclusivo y privado a sus propias sesiones, perfiles y datos." }),
								"\n",
								/* @__PURE__ */ T.jsxs("h4", {
									style: {
										color: "var(--accent)",
										fontWeight: "700",
										marginTop: "0.5rem",
										display: "flex",
										alignItems: "center",
										gap: "0.4rem"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("svg", {
											className: "ui-icon",
											"aria-hidden": "true",
											children: /* @__PURE__ */ T.jsx("use", { href: "#icon-download" })
										}),
										"\n                    2. ARQUITECTURA DEL MOTOR LOCAL (pablitohost.exe / pablitopyhost.exe) Y PRIVACIDAD TOTAL DE TU PC\n                "
									]
								}),
								"\n",
								/* @__PURE__ */ T.jsxs("div", {
									style: {
										background: "var(--bg-card)",
										border: "1px solid var(--border)",
										borderRadius: "8px",
										padding: "1rem",
										display: "flex",
										flexDirection: "column",
										gap: "0.75rem"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsxs("p", { children: [
											/* @__PURE__ */ T.jsx("strong", { children: "¿Por qué se descarga el ejecutable local?" }),
											/* @__PURE__ */ T.jsx("br", {}),
											"\n                    Los navegadores web estándar tienen limitaciones técnicas estrictas: no pueden generar de forma nativa documentos de Microsoft Word (.docx) con estructuras complejas como tablas anidadas con anchos milimétricos del MINEDU, listas de cotejo con formato oficial de evaluación formativa y fórmulas matemáticas o científicas editables en formato OMML (Office Math Markup Language). Para lograr una calidad de impresión física 100% idéntica a la normativa de UGEL/DRE y ",
											/* @__PURE__ */ T.jsx("strong", { children: "sin subir tus documentos pedagógicos a servidores o convertidores externos en la nube" }),
											", se desarrolló el motor local ",
											/* @__PURE__ */ T.jsx("code", { children: "pablitohost.exe" }),
											" (también denominado ",
											/* @__PURE__ */ T.jsx("code", { children: "pablitopyhost.exe" }),
											")."
										] }),
										"\n",
										/* @__PURE__ */ T.jsxs("p", { children: [
											/* @__PURE__ */ T.jsx("strong", { children: "Arquitectura técnica en Python:" }),
											/* @__PURE__ */ T.jsx("br", {}),
											"\n                    El motor es un micro-servicio local programado íntegramente en ",
											/* @__PURE__ */ T.jsx("strong", { children: "Python" }),
											" utilizando un servidor asíncrono ultraligero (FastAPI / Uvicorn) y bibliotecas especializadas de manipulación XML/docx. Se ejecuta de forma aislada en segundo plano en tu propia computadora escuchando únicamente en el puerto local ",
											/* @__PURE__ */ T.jsx("code", { children: "http://127.0.0.1:8000" }),
											"."
										] }),
										"\n",
										/* @__PURE__ */ T.jsxs("p", { children: [
											/* @__PURE__ */ T.jsx("strong", { children: "Comunicación segura mediante Tokens Autorizados:" }),
											/* @__PURE__ */ T.jsx("br", {}),
											"\n                    La aplicación web se conecta con el motor local a través del estándar de seguridad ",
											/* @__PURE__ */ T.jsx("strong", { children: "Private Network Access (PNA)" }),
											". Toda petición requiere obligatoriamente un ",
											/* @__PURE__ */ T.jsx("strong", { children: "token criptográfico de vinculación" }),
											" generado al iniciar el programa. Asimismo, el motor cuenta con validación estricta de origen (CORS): únicamente procesa solicitudes emitidas desde el dominio oficial verificado (",
											/* @__PURE__ */ T.jsx("code", { children: "https://sesiones.sypablitodp.site" }),
											") o el entorno local de desarrollo. Cualquier solicitud proveniente de páginas web no autorizadas o scripts de terceros es rechazada automáticamente."
										] }),
										"\n",
										/* @__PURE__ */ T.jsx("p", { children: /* @__PURE__ */ T.jsx("strong", { children: "Garantía de Privacidad y Aislamiento (No intrusión en tu sistema):" }) }),
										"\n",
										/* @__PURE__ */ T.jsxs("ul", {
											style: {
												margin: "0",
												paddingLeft: "1.2rem",
												display: "flex",
												flexDirection: "column",
												gap: "0.4rem"
											},
											children: [
												"\n",
												/* @__PURE__ */ T.jsxs("li", { children: [/* @__PURE__ */ T.jsx("strong", { children: "Sin exploración de documentos personales:" }), " El motor no busca ni recopila tus fotos, documentos o archivos personales. Utiliza sus recursos de aplicación y el contenido que el navegador le envía para exportar."] }),
												"\n",
												/* @__PURE__ */ T.jsxs("li", { children: [/* @__PURE__ */ T.jsx("strong", { children: "Cero telemetría invasiva:" }), " No monitorea la actividad de tu PC, no registra pulsaciones de teclado, ni accede a periféricos, micrófonos o cámaras."] }),
												"\n",
												/* @__PURE__ */ T.jsxs("li", { children: [/* @__PURE__ */ T.jsx("strong", { children: "Exportación local:" }), " Recibe el contenido de la sesión o planificación desde el navegador y devuelve el archivo Word o PDF. Según el formato, puede utilizar archivos temporales durante la conversión."] }),
												"\n"
											]
										}),
										"\n"
									]
								}),
								"\n",
								/* @__PURE__ */ T.jsxs("h4", {
									style: {
										color: "var(--accent)",
										fontWeight: "700",
										marginTop: "0.5rem",
										display: "flex",
										alignItems: "center",
										gap: "0.4rem"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("svg", {
											className: "ui-icon",
											"aria-hidden": "true",
											children: /* @__PURE__ */ T.jsx("use", { href: "#icon-sparkles" })
										}),
										"\n                    3. ASISTENCIA PEDAGÓGICA CON INTELIGENCIA ARTIFICIAL Y CRÉDITOS\n                "
									]
								}),
								"\n",
								/* @__PURE__ */ T.jsxs("p", { children: [
									"Space Lab utiliza OpenAI, Google Gemini y DeepSeek para asistir en la redacción pedagógica. Al solicitar una función de IA, el contenido necesario de tu solicitud y, si los adjuntas, textos o imágenes, se envía mediante las funciones de Supabase al proveedor seleccionado. Estos proveedores procesan ese contenido según sus propias condiciones. Los nombres de alumnos no son necesarios para generar una sesión: evita incluir datos personales de estudiantes en instrucciones y adjuntos. Las claves de los proveedores permanecen en los secretos del servidor y no se entregan al navegador. El uso de IA se registra mediante un ",
									/* @__PURE__ */ T.jsx("strong", { children: "sistema de créditos" }),
									"."
								] }),
								"\n",
								/* @__PURE__ */ T.jsxs("h4", {
									style: {
										color: "var(--accent)",
										fontWeight: "700",
										marginTop: "0.5rem",
										display: "flex",
										alignItems: "center",
										gap: "0.4rem"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("svg", {
											className: "ui-icon",
											"aria-hidden": "true",
											children: /* @__PURE__ */ T.jsx("use", { href: "#icon-file" })
										}),
										"\n                    4. PROPIEDAD INTELECTUAL Y TITULARIDAD DOCENTE\n                "
									]
								}),
								"\n",
								/* @__PURE__ */ T.jsxs("p", { children: [
									"Todas las sesiones de aprendizaje, programaciones curriculares, fichas de aplicación, rúbricas y materiales creados o editados en la plataforma son ",
									/* @__PURE__ */ T.jsx("strong", { children: "propiedad intelectual exclusiva del docente que los elabora" }),
									". Space Lab no se atribuye ningún derecho de autor sobre los contenidos pedagógicos generados por sus usuarios."
								] }),
								"\n",
								/* @__PURE__ */ T.jsxs("h4", {
									style: {
										color: "var(--accent)",
										fontWeight: "700",
										marginTop: "0.5rem",
										display: "flex",
										alignItems: "center",
										gap: "0.4rem"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("svg", {
											className: "ui-icon",
											"aria-hidden": "true",
											children: /* @__PURE__ */ T.jsx("use", { href: "#icon-target" })
										}),
										"\n                    5. RESPONSABILIDAD Y AUTONOMÍA PEDAGÓGICA\n                "
									]
								}),
								"\n",
								/* @__PURE__ */ T.jsx("p", { children: "La inteligencia artificial y los asistentes de Space Lab actúan como herramientas de apoyo para agilizar la labor administrativa y brindar sugerencias curriculares basadas en el CNEB. Es responsabilidad exclusiva del docente revisar, adecuar a su contexto real y validar pedagógicamente cada sesión antes de su desarrollo en el aula o presentación formal ante la dirección de su institución educativa, UGEL o DRE." }),
								"\n",
								/* @__PURE__ */ T.jsxs("h4", {
									style: {
										color: "var(--accent)",
										fontWeight: "700",
										marginTop: "0.5rem",
										display: "flex",
										alignItems: "center",
										gap: "0.4rem"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("svg", {
											className: "ui-icon",
											"aria-hidden": "true",
											children: /* @__PURE__ */ T.jsx("use", { href: "#icon-shield" })
										}),
										"\n                    6. PROTECCIÓN DE DATOS PERSONALES (LEY N° 29733) Y DERECHOS ARCO\n                "
									]
								}),
								"\n",
								/* @__PURE__ */ T.jsx("p", { children: "Supabase gestiona la autenticación y el almacenamiento de perfiles, sesiones, planificaciones y listas de alumnos que guardas en tu cuenta. El navegador conserva copias y borradores locales; en equipos compartidos, cada cuenta dispone de un espacio local separado. La información necesaria para las funciones de IA se procesa como se describe en la sección anterior. No vendemos ni alquilamos tus datos. Para solicitar acceso, rectificación, cancelación u oposición al tratamiento de tus datos, o la eliminación de tu cuenta y contenido, utiliza el canal oficial de soporte indicado a continuación. El alcance y los plazos de conservación y eliminación deben confirmarse con soporte durante la beta." }),
								"\n",
								/* @__PURE__ */ T.jsxs("h4", {
									style: {
										color: "var(--accent)",
										fontWeight: "700",
										marginTop: "0.5rem",
										display: "flex",
										alignItems: "center",
										gap: "0.4rem"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("svg", {
											className: "ui-icon",
											"aria-hidden": "true",
											children: /* @__PURE__ */ T.jsx("use", { href: "#icon-mail" })
										}),
										"\n                    7. CANALES DE CONTACTO Y SOPORTE OFICIAL\n                "
									]
								}),
								"\n",
								/* @__PURE__ */ T.jsx("p", { children: "Para consultas técnicas, asistencia con el motor local, dudas sobre privacidad o reportes, puedes comunicarte directamente con el desarrollador:" }),
								"\n",
								/* @__PURE__ */ T.jsxs("div", {
									style: {
										display: "flex",
										flexWrap: "wrap",
										gap: "0.6rem",
										fontSize: "0.82rem"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsxs("a", {
											href: "mailto:pabloclsa87@gmail.com",
											style: {
												display: "inline-flex",
												alignItems: "center",
												gap: "4px",
												padding: "4px 10px",
												background: "rgba(255,255,255,0.05)",
												border: "1px solid var(--border)",
												borderRadius: "6px",
												color: "var(--color-foreground)",
												textDecoration: "none"
											},
											children: [
												"\n",
												/* @__PURE__ */ T.jsx("svg", {
													className: "ui-icon",
													"aria-hidden": "true",
													children: /* @__PURE__ */ T.jsx("use", { href: "#icon-mail" })
												}),
												" pabloclsa87@gmail.com\n                    "
											]
										}),
										"\n",
										/* @__PURE__ */ T.jsxs("a", {
											href: "https://wa.me/51918165428",
											target: "_blank",
											rel: "noopener noreferrer",
											style: {
												display: "inline-flex",
												alignItems: "center",
												gap: "4px",
												padding: "4px 10px",
												background: "rgba(37, 211, 102, 0.1)",
												border: "1px solid rgba(37, 211, 102, 0.3)",
												borderRadius: "6px",
												color: "#25d366",
												textDecoration: "none"
											},
											children: [
												"\n",
												/* @__PURE__ */ T.jsx("svg", {
													className: "ui-icon",
													"aria-hidden": "true",
													children: /* @__PURE__ */ T.jsx("use", { href: "#icon-whatsapp" })
												}),
												" WhatsApp: 918 165 428\n                    "
											]
										}),
										"\n",
										/* @__PURE__ */ T.jsxs("a", {
											href: "https://space.sypablitodp.site",
											target: "_blank",
											rel: "noopener noreferrer",
											style: {
												display: "inline-flex",
												alignItems: "center",
												gap: "4px",
												padding: "4px 10px",
												background: "rgba(0, 210, 255, 0.1)",
												border: "1px solid rgba(0, 210, 255, 0.3)",
												borderRadius: "6px",
												color: "#00d2ff",
												textDecoration: "none"
											},
											children: [
												"\n",
												/* @__PURE__ */ T.jsx("svg", {
													className: "ui-icon",
													"aria-hidden": "true",
													children: /* @__PURE__ */ T.jsx("use", { href: "#icon-globe" })
												}),
												" space.sypablitodp.site\n                    "
											]
										}),
										"\n"
									]
								}),
								"\n",
								/* @__PURE__ */ T.jsxs("h4", {
									style: {
										color: "var(--accent)",
										fontWeight: "700",
										marginTop: "0.5rem",
										display: "flex",
										alignItems: "center",
										gap: "0.4rem"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("svg", {
											className: "ui-icon",
											"aria-hidden": "true",
											children: /* @__PURE__ */ T.jsx("use", { href: "#icon-building" })
										}),
										"\n                    8. LEGISLACIÓN APLICABLE Y JURISDICCIÓN\n                "
									]
								}),
								"\n",
								/* @__PURE__ */ T.jsxs("p", { children: [
									"Los presentes Términos y Condiciones se rigen e interpretan según las leyes de la República del Perú. Para cualquier controversia, las partes se someten voluntariamente a la competencia exclusiva de los jueces y tribunales del distrito judicial de ",
									/* @__PURE__ */ T.jsx("strong", { children: "Huánuco, Perú" }),
									"."
								] }),
								"\n"
							]
						}),
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							style: {
								marginTop: "1.5rem",
								paddingTop: "1rem",
								borderTop: "1px solid var(--border)",
								display: "flex",
								justifyContent: "flex-end",
								gap: "0.75rem"
							},
							children: [
								"\n",
								/* @__PURE__ */ T.jsxs("button", {
									id: "btn-accept-terms-modal",
									className: "btn btn-primary",
									style: {
										padding: "0.6rem 1.4rem",
										fontWeight: "600",
										display: "inline-flex",
										alignItems: "center",
										gap: "0.4rem"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("svg", {
											className: "ui-icon",
											"aria-hidden": "true",
											children: /* @__PURE__ */ T.jsx("use", { href: "#icon-check" })
										}),
										"\n                    Entendido y Aceptar\n                "
									]
								}),
								"\n"
							]
						}),
						"\n"
					]
				}),
				"\n"
			]
		}),
		"\n"
	] });
}
// react-ui/src/surfaces/GlobalOverlays.tsx
function Tm() {
	return /* @__PURE__ */ T.jsxs(T.Fragment, { children: [
		" ",
		"\n",
		/* @__PURE__ */ T.jsx("div", {
			id: "toast-container",
			className: "toast-container",
			children: /* @__PURE__ */ T.jsx(ym, {})
		}),
		"\n",
		/* @__PURE__ */ T.jsx(xm, {}),
		"\n",
		/* @__PURE__ */ T.jsx(bm, {}),
		"\n",
		/* @__PURE__ */ T.jsx(wm, {}),
		"\n",
		"\n",
		/* @__PURE__ */ T.jsxs("div", {
			id: "loader-overlay",
			className: "loader-overlay hidden",
			children: [
				"\n",
				/* @__PURE__ */ T.jsxs("div", {
					className: "loader-content",
					children: [
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							className: "loader-spinner",
							children: [
								"\n",
								/* @__PURE__ */ T.jsx("div", { className: "orbit" }),
								"\n",
								/* @__PURE__ */ T.jsx("div", { className: "orbit orbit-2" }),
								"\n",
								/* @__PURE__ */ T.jsx("div", { className: "orbit orbit-3" }),
								"\n",
								/* @__PURE__ */ T.jsx("div", { className: "core" }),
								"\n"
							]
						}),
						"\n",
						/* @__PURE__ */ T.jsx("p", {
							id: "loader-text",
							className: "loader-text",
							children: "Generando sesión con IA..."
						}),
						"\n"
					]
				}),
				"\n"
			]
		}),
		"\n",
		/* @__PURE__ */ T.jsx(Cm, {}),
		"\n",
		/* @__PURE__ */ T.jsx(Sm, {}),
		"\n",
		"\n",
		/* @__PURE__ */ T.jsx("canvas", {
			id: "space-bg",
			className: "space-background",
			hidden: !0,
			"aria-hidden": "true"
		}),
		"\n"
	] });
}
// react-ui/src/surfaces/ThemeToggle.tsx
function Em() {
	return /* @__PURE__ */ T.jsxs("button", {
		className: "btn btn-ghost theme-toggle",
		type: "button",
		"data-theme-toggle": "",
		"aria-label": "Cambiar tema",
		children: [/* @__PURE__ */ T.jsx(fl, {
			className: "theme-toggle-moon",
			size: 19,
			"aria-hidden": "true"
		}), /* @__PURE__ */ T.jsx(lu, {
			className: "theme-toggle-sun",
			size: 19,
			"aria-hidden": "true"
		})]
	});
}
// react-ui/src/surfaces/Landing.tsx
var eh = [
	["#capacidades", "Funciones"],
	["#como-funciona", "Cómo funciona"],
	["#motor-local", "Motor local"],
	["#modelos-ia", "Modelos IA"],
	["#preguntas-frecuentes", "FAQ"]
], th = [
	{
		Icon: us,
		title: "Catálogo CNEB integrado",
		description: "Competencias, capacidades y desempeños organizados por nivel, ciclo, grado y área curricular."
	},
	{
		Icon: _c,
		title: "Unidades y sesiones vinculadas",
		description: "Diseña unidades o proyectos de aprendizaje y genera sesiones enlazadas con secuencia coherente."
	},
	{
		Icon: lc,
		title: "Editor A4 en vivo",
		description: "Ajusta encabezados institucionales, logos, márgenes, tipografía y tablas directamente sobre la hoja."
	},
	{
		Icon: ru,
		title: "Matemática y evaluación",
		description: "Renderizado LaTeX/KaTeX, ecuaciones editables OMML en Word, rúbricas, listas de cotejo y fichas."
	},
	{
		Icon: ed,
		title: "Copiloto pedagógico IA",
		description: "Refina bloques de texto, propone criterios y resuelve dudas desde el asistente flotante."
	},
	{
		Icon: rc,
		title: "Guardado local y nube",
		description: "Trabaja sin conexión en tu navegador y sincroniza tu biblioteca al iniciar sesión."
	}
], nh = [
	{
		num: "01",
		title: "Define el contexto",
		description: "Indica el nivel, el grado, el área, la duración y el enfoque de la sesión."
	},
	{
		num: "02",
		title: "Elige los aprendizajes",
		description: "Revisa las competencias del CNEB y aporta tus criterios, actividades y evidencias."
	},
	{
		num: "03",
		title: "Revisa y exporta",
		description: "Edita la propuesta en la hoja A4, guárdala en tu biblioteca o descárgala en Word o PDF."
	}
], rh = [
	"Word .docx nativo con tablas, encabezados y logos",
	"Ecuaciones matemáticas OMML editables en Office",
	"PDF A4 fiel a la vista previa oficial MINEDU",
	"Conexión local segura únicamente en 127.0.0.1"
], ih = [
	{
		name: "OpenAI",
		tag: "Razonamiento equilibrado",
		description: "Ideal para redactar secuencias didácticas claras, propósitos coherentes y fichas paso a paso."
	},
	{
		name: "Claude",
		tag: "Redacción pedagógica",
		description: "Destaca en rúbricas detalladas, preguntas de reflexión y adaptación de textos escolares."
	},
	{
		name: "Gemini",
		tag: "Velocidad y contexto",
		description: "Ágil para estructurar borradores extensos, analizar fuentes adjuntas y variar actividades."
	},
	{
		name: "DeepSeek",
		tag: "Enfoque analítico",
		description: "Útil para ejercicios graduados, problemas matemáticos y revisión lógica de criterios."
	}
], ah = [
	["¿Necesito instalar el motor local?", "Puedes preparar, editar, guardar e imprimir sesiones desde el navegador. El motor local para Windows habilita la exportación a Word editable."],
	["¿Qué partes de la sesión puedo editar?", "Puedes ajustar los datos de la clase, el propósito, los criterios de evaluación y las actividades. También puedes cambiar el diseño del documento y añadir el logo de tu institución."],
	["¿Cómo se guarda mi trabajo?", "Las sesiones se guardan en este dispositivo. Con una cuenta, también puedes sincronizar tu biblioteca en la nube."],
	["¿Cuándo uso créditos de IA?", "La generación con IA usa créditos de tu cuenta. Consulta tu saldo y tu plan en Mi espacio."],
	["¿Funciona para Inicial, Primaria y Secundaria?", "Sí. El asistente y el catálogo curricular abarcan los tres niveles de la Educación Básica Regular con sus ciclos y áreas correspondientes."],
	["¿Puedo crear unidades y proyectos de aprendizaje?", "Sí. Desde Mi espacio puedes organizar unidades y proyectos con secuencias de sesiones vinculadas que mantienen continuidad pedagógica."]
];
function oh() {
	return /* @__PURE__ */ T.jsx("ul", { children: eh.map(([e, t]) => /* @__PURE__ */ T.jsx("li", { children: /* @__PURE__ */ T.jsx("a", {
		href: e,
		children: t
	}) }, e)) });
}
function sh() {
	return /* @__PURE__ */ T.jsxs("div", {
		id: "landing-view",
		className: "landing-view",
		children: [
			/* @__PURE__ */ T.jsx("a", {
				className: "landing-skip",
				href: "#landing-main",
				children: "Ir al contenido"
			}),
			/* @__PURE__ */ T.jsx("header", {
				className: "landing-navbar",
				children: /* @__PURE__ */ T.jsxs("div", {
					className: "landing-wrap landing-nav",
					children: [
						/* @__PURE__ */ T.jsxs("a", {
							href: "#/landing",
							className: "landing-brand",
							"aria-label": "Space Lab, inicio",
							children: [/* @__PURE__ */ T.jsx("img", {
								src: "assets/favicon.svg",
								alt: "",
								width: "36",
								height: "36"
							}), /* @__PURE__ */ T.jsxs("span", { children: ["Space Lab", /* @__PURE__ */ T.jsx("small", { children: "Sesiones educativas" })] })]
						}),
						/* @__PURE__ */ T.jsx("nav", {
							className: "landing-nav-links",
							"aria-label": "Secciones de la portada",
							children: /* @__PURE__ */ T.jsx(oh, {})
						}),
						/* @__PURE__ */ T.jsxs("div", {
							className: "landing-nav-actions",
							children: [
								/* @__PURE__ */ T.jsx(Em, {}),
								/* @__PURE__ */ T.jsx("button", {
									type: "button",
									className: "btn btn-secondary landing-login",
									"data-action": "open-login",
									children: "Iniciar sesión"
								}),
								/* @__PURE__ */ T.jsx("button", {
									type: "button",
									className: "btn btn-secondary landing-editor",
									"data-action": "enter-app",
									children: "Ir al editor"
								}),
								/* @__PURE__ */ T.jsxs("details", {
									className: "command-menu landing-mobile-menu",
									children: [/* @__PURE__ */ T.jsx("summary", {
										className: "btn btn-ghost",
										"aria-label": "Menú de la portada",
										children: /* @__PURE__ */ T.jsx(cl, {
											size: 20,
											"aria-hidden": "true"
										})
									}), /* @__PURE__ */ T.jsxs("nav", {
										className: "command-menu-panel",
										"aria-label": "Secciones de la portada",
										children: [/* @__PURE__ */ T.jsx(oh, {}), /* @__PURE__ */ T.jsx("button", {
											type: "button",
											className: "btn btn-ghost",
											"data-action": "open-login",
											children: "Iniciar sesión"
										})]
									})]
								})
							]
						})
					]
				})
			}),
			/* @__PURE__ */ T.jsxs("main", {
				id: "landing-main",
				tabIndex: -1,
				children: [
					/* @__PURE__ */ T.jsxs("section", {
						className: "landing-wrap landing-intro",
						"aria-labelledby": "landing-title",
						children: [/* @__PURE__ */ T.jsxs("div", {
							className: "landing-intro-copy",
							children: [
								/* @__PURE__ */ T.jsx("h1", {
									id: "landing-title",
									children: "Planifica tus sesiones de aprendizaje"
								}),
								/* @__PURE__ */ T.jsx("p", {
									className: "landing-lede",
									children: "Prepara clases para Inicial, Primaria y Secundaria. Trabaja con el CNEB, ajusta tu sesión en una hoja A4 y llévala a Word o PDF."
								}),
								/* @__PURE__ */ T.jsxs("div", {
									className: "landing-actions",
									children: [/* @__PURE__ */ T.jsxs("button", {
										type: "button",
										className: "btn btn-primary",
										"data-action": "enter-app",
										children: ["Crear mi sesión ", /* @__PURE__ */ T.jsx(os, {
											size: 18,
											"aria-hidden": "true"
										})]
									}), /* @__PURE__ */ T.jsx("a", {
										href: "#como-funciona",
										className: "btn-alternate",
										children: "Ver cómo funciona"
									})]
								}),
								/* @__PURE__ */ T.jsxs("dl", {
									className: "landing-proof-strip",
									"aria-label": "Resumen de capacidades",
									children: [
										/* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsx("dt", { children: "3 niveles" }), /* @__PURE__ */ T.jsx("dd", { children: "Inicial, Primaria y Secundaria" })] }),
										/* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsx("dt", { children: "A4 MINEDU" }), /* @__PURE__ */ T.jsx("dd", { children: "Word (.docx) y PDF oficial" })] }),
										/* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsx("dt", { children: "4 motores IA" }), /* @__PURE__ */ T.jsx("dd", { children: "Selección automática o manual" })] })
									]
								})
							]
						}), /* @__PURE__ */ T.jsxs("div", {
							className: "landing-document-desk",
							"aria-label": "Ejemplo de una sesión de aprendizaje",
							children: [
								/* @__PURE__ */ T.jsxs("div", {
									className: "landing-document-bar",
									children: [
										/* @__PURE__ */ T.jsxs("span", {
											className: "landing-desk-title",
											children: [/* @__PURE__ */ T.jsx(lc, {
												size: 16,
												"aria-hidden": "true"
											}), " Vista previa"]
										}),
										/* @__PURE__ */ T.jsxs("div", {
											className: "landing-sample-tabs",
											role: "tablist",
											"aria-label": "Ejemplos por nivel educativo",
											children: [
												/* @__PURE__ */ T.jsx("button", {
													type: "button",
													role: "tab",
													"aria-selected": "true",
													className: "landing-sample-tab is-active",
													"data-landing-sample": "secundaria",
													children: "Secundaria"
												}),
												/* @__PURE__ */ T.jsx("button", {
													type: "button",
													role: "tab",
													"aria-selected": "false",
													className: "landing-sample-tab",
													"data-landing-sample": "primaria",
													children: "Primaria"
												}),
												/* @__PURE__ */ T.jsx("button", {
													type: "button",
													role: "tab",
													"aria-selected": "false",
													className: "landing-sample-tab",
													"data-landing-sample": "inicial",
													children: "Inicial"
												})
											]
										}),
										/* @__PURE__ */ T.jsx("span", {
											className: "landing-a4-badge",
											children: "A4"
										})
									]
								}),
								/* @__PURE__ */ T.jsxs("article", {
									className: "landing-document",
									id: "landing-sample-sheet",
									children: [
										/* @__PURE__ */ T.jsxs("header", { children: [/* @__PURE__ */ T.jsx("p", {
											"data-sample-field": "meta",
											children: "Ciencia y Tecnología · 2.º de Secundaria"
										}), /* @__PURE__ */ T.jsx("h2", {
											"data-sample-field": "title",
											children: "Diseñamos un huerto para nuestra escuela"
										})] }),
										/* @__PURE__ */ T.jsxs("dl", {
											className: "landing-document-meta",
											children: [/* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsx("dt", { children: "Duración" }), /* @__PURE__ */ T.jsx("dd", {
												"data-sample-field": "duration",
												children: "90 min"
											})] }), /* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsx("dt", { children: "Evidencia" }), /* @__PURE__ */ T.jsx("dd", {
												"data-sample-field": "evidence",
												children: "Boceto del huerto"
											})] })]
										}),
										/* @__PURE__ */ T.jsx("h3", { children: "Propósito de aprendizaje" }),
										/* @__PURE__ */ T.jsx("p", {
											"data-sample-field": "purpose",
											children: "Proponer una solución para cultivar plantas en un espacio de la escuela."
										}),
										/* @__PURE__ */ T.jsx("h3", { children: "Secuencia didáctica" }),
										/* @__PURE__ */ T.jsxs("dl", {
											className: "landing-document-sequence",
											children: [
												/* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsx("dt", { children: "Inicio" }), /* @__PURE__ */ T.jsx("dd", {
													"data-sample-field": "inicio",
													children: "Observamos los espacios disponibles."
												})] }),
												/* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsx("dt", { children: "Desarrollo" }), /* @__PURE__ */ T.jsx("dd", {
													"data-sample-field": "desarrollo",
													children: "Comparamos alternativas y dibujamos el huerto."
												})] }),
												/* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsx("dt", { children: "Cierre" }), /* @__PURE__ */ T.jsx("dd", {
													"data-sample-field": "cierre",
													children: "Explicamos qué necesita el diseño para funcionar."
												})] })
											]
										}),
										/* @__PURE__ */ T.jsxs("div", {
											className: "landing-document-instrument",
											children: [/* @__PURE__ */ T.jsx(sc, {
												size: 15,
												"aria-hidden": "true"
											}), /* @__PURE__ */ T.jsxs("span", { children: [
												/* @__PURE__ */ T.jsx("strong", { children: "Instrumento:" }),
												" ",
												/* @__PURE__ */ T.jsx("span", {
													"data-sample-field": "instrument",
													children: "Rúbrica y lista de cotejo"
												})
											] })]
										})
									]
								}),
								/* @__PURE__ */ T.jsxs("p", {
									className: "landing-desk-footer",
									children: [/* @__PURE__ */ T.jsx(ws, {
										size: 15,
										"aria-hidden": "true"
									}), "Listo para editar en vivo y exportar a Word (.docx) o PDF"]
								})
							]
						})]
					}),
					/* @__PURE__ */ T.jsx("section", {
						id: "capacidades",
						className: "landing-band",
						"aria-labelledby": "landing-features-title",
						"data-reveal": "",
						children: /* @__PURE__ */ T.jsxs("div", {
							className: "landing-wrap landing-block",
							children: [/* @__PURE__ */ T.jsxs("div", {
								className: "landing-block-header",
								children: [/* @__PURE__ */ T.jsx("h2", {
									id: "landing-features-title",
									children: "Todo el flujo pedagógico en un solo taller"
								}), /* @__PURE__ */ T.jsx("p", { children: "Desde el propósito curricular hasta el documento final listo para imprimir o compartir." })]
							}), /* @__PURE__ */ T.jsx("div", {
								className: "landing-features-grid",
								children: th.map(({ Icon: e, title: t, description: n }) => /* @__PURE__ */ T.jsxs("article", {
									className: "landing-feature-card",
									"data-reveal": "",
									children: [
										/* @__PURE__ */ T.jsx("span", {
											className: "landing-feature-icon",
											"aria-hidden": "true",
											children: /* @__PURE__ */ T.jsx(e, { size: 20 })
										}),
										/* @__PURE__ */ T.jsx("h3", { children: t }),
										/* @__PURE__ */ T.jsx("p", { children: n })
									]
								}, t))
							})]
						})
					}),
					/* @__PURE__ */ T.jsxs("section", {
						id: "como-funciona",
						className: "landing-wrap landing-block",
						"aria-labelledby": "landing-workflow",
						"data-reveal": "",
						children: [/* @__PURE__ */ T.jsxs("div", {
							className: "landing-block-header",
							children: [/* @__PURE__ */ T.jsx("h2", {
								id: "landing-workflow",
								children: "De los datos de clase al documento"
							}), /* @__PURE__ */ T.jsx("p", { children: "Tres pasos claros para preparar una sesión alineada al currículo sin perder tiempo en formato." })]
						}), /* @__PURE__ */ T.jsx("ol", {
							className: "landing-steps-cards",
							children: nh.map((e) => /* @__PURE__ */ T.jsxs("li", {
								"data-reveal": "",
								children: [
									/* @__PURE__ */ T.jsx("span", {
										className: "landing-step-badge",
										children: e.num
									}),
									/* @__PURE__ */ T.jsx("h3", { children: e.title }),
									/* @__PURE__ */ T.jsx("p", { children: e.description })
								]
							}, e.num))
						})]
					}),
					/* @__PURE__ */ T.jsx("section", {
						id: "motor-local",
						className: "landing-band",
						"aria-labelledby": "landing-engine",
						"data-reveal": "",
						children: /* @__PURE__ */ T.jsxs("div", {
							className: "landing-wrap landing-engine-grid",
							children: [/* @__PURE__ */ T.jsxs("div", { children: [
								/* @__PURE__ */ T.jsx("h2", {
									id: "landing-engine",
									children: "Word editable con el motor local"
								}),
								/* @__PURE__ */ T.jsx("p", { children: "Instala el motor en Windows para exportar sesiones en formato .docx con sus tablas, encabezados y logos. Para obtener un PDF, puedes imprimir directamente desde el editor." }),
								/* @__PURE__ */ T.jsxs("div", {
									className: "landing-actions",
									children: [/* @__PURE__ */ T.jsxs("a", {
										href: "descargas_landing.html",
										className: "btn-alternate",
										children: [/* @__PURE__ */ T.jsx(ac, {
											size: 17,
											"aria-hidden": "true"
										}), " Descargar motor local (.exe)"]
									}), /* @__PURE__ */ T.jsx("a", {
										href: "conexion.html",
										className: "landing-text-link",
										children: "Ver estado de conexión"
									})]
								})
							] }), /* @__PURE__ */ T.jsxs("div", {
								className: "landing-engine-card",
								children: [/* @__PURE__ */ T.jsxs("p", {
									className: "landing-engine-card-title",
									children: [/* @__PURE__ */ T.jsx(sc, {
										size: 18,
										"aria-hidden": "true"
									}), " Exportación oficial Windows"]
								}), /* @__PURE__ */ T.jsx("ul", {
									className: "landing-engine-specs",
									children: rh.map((e) => /* @__PURE__ */ T.jsxs("li", { children: [/* @__PURE__ */ T.jsx(ws, {
										size: 16,
										"aria-hidden": "true"
									}), /* @__PURE__ */ T.jsx("span", { children: e })] }, e))
								})]
							})]
						})
					}),
					/* @__PURE__ */ T.jsxs("section", {
						id: "modelos-ia",
						className: "landing-wrap landing-block",
						"aria-labelledby": "landing-models",
						"data-reveal": "",
						children: [/* @__PURE__ */ T.jsxs("div", {
							className: "landing-block-header",
							children: [/* @__PURE__ */ T.jsx("h2", {
								id: "landing-models",
								children: "Modelos de IA"
							}), /* @__PURE__ */ T.jsx("p", { children: "Usa la selección automática o elige el modelo que prefieras en el editor. Revisa y ajusta siempre la propuesta antes de llevarla al aula." })]
						}), /* @__PURE__ */ T.jsx("ul", {
							className: "landing-models-grid",
							children: ih.map((e) => /* @__PURE__ */ T.jsxs("li", {
								className: "landing-model-card",
								"data-reveal": "",
								children: [/* @__PURE__ */ T.jsxs("div", {
									className: "landing-model-head",
									children: [/* @__PURE__ */ T.jsxs("strong", { children: [
										/* @__PURE__ */ T.jsx(au, {
											size: 16,
											"aria-hidden": "true"
										}),
										" ",
										e.name
									] }), /* @__PURE__ */ T.jsx("span", { children: e.tag })]
								}), /* @__PURE__ */ T.jsx("p", { children: e.description })]
							}, e.name))
						})]
					}),
					/* @__PURE__ */ T.jsx("section", {
						id: "preguntas-frecuentes",
						className: "landing-band",
						"aria-labelledby": "landing-faq",
						"data-reveal": "",
						children: /* @__PURE__ */ T.jsxs("div", {
							className: "landing-wrap landing-section-grid",
							children: [/* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsx("h2", {
								id: "landing-faq",
								children: "Preguntas frecuentes"
							}), /* @__PURE__ */ T.jsx("p", {
								className: "landing-faq-note",
								children: "Respuestas rápidas sobre el editor, los niveles curriculares y la exportación."
							})] }), /* @__PURE__ */ T.jsx("div", {
								className: "landing-questions",
								children: ah.map(([e, t]) => /* @__PURE__ */ T.jsxs("details", { children: [/* @__PURE__ */ T.jsxs("summary", { children: [e, /* @__PURE__ */ T.jsx(bs, {
									size: 18,
									"aria-hidden": "true"
								})] }), /* @__PURE__ */ T.jsx("p", { children: t })] }, e))
							})]
						})
					}),
					/* @__PURE__ */ T.jsx("section", {
						className: "landing-wrap landing-cta-section",
						"aria-labelledby": "landing-cta-title",
						"data-reveal": "",
						children: /* @__PURE__ */ T.jsxs("div", {
							className: "landing-cta-banner",
							children: [/* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsx("h2", {
								id: "landing-cta-title",
								children: "Empieza a planificar tu próxima clase"
							}), /* @__PURE__ */ T.jsx("p", { children: "Crea una sesión desde cero en minutos o ingresa a tu biblioteca para continuar tus borradores." })] }), /* @__PURE__ */ T.jsxs("div", {
								className: "landing-actions",
								children: [/* @__PURE__ */ T.jsxs("button", {
									type: "button",
									className: "btn btn-primary",
									"data-action": "enter-app",
									children: ["Crear mi sesión ", /* @__PURE__ */ T.jsx(os, {
										size: 18,
										"aria-hidden": "true"
									})]
								}), /* @__PURE__ */ T.jsx("button", {
									type: "button",
									className: "btn btn-secondary",
									"data-action": "open-login",
									children: "Iniciar sesión"
								})]
							})]
						})
					}),
					/* @__PURE__ */ T.jsx("section", {
						id: "contacto",
						className: "landing-band",
						"aria-labelledby": "landing-contact",
						"data-reveal": "",
						children: /* @__PURE__ */ T.jsxs("div", {
							className: "landing-wrap landing-section-grid",
							children: [/* @__PURE__ */ T.jsx("h2", {
								id: "landing-contact",
								children: "Contacto y soporte"
							}), /* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsx("p", { children: "Escríbenos si necesitas ayuda con el editor, tu cuenta o el motor local." }), /* @__PURE__ */ T.jsxs("div", {
								className: "landing-actions",
								children: [
									/* @__PURE__ */ T.jsxs("a", {
										href: "https://wa.me/51918165428",
										target: "_blank",
										rel: "noopener noreferrer",
										className: "btn-secondary",
										children: [/* @__PURE__ */ T.jsx(ul, {
											size: 17,
											"aria-hidden": "true"
										}), " WhatsApp"]
									}),
									/* @__PURE__ */ T.jsxs("a", {
										href: "mailto:pabloclsa87@gmail.com",
										className: "btn-secondary",
										children: [/* @__PURE__ */ T.jsx(ol, {
											size: 17,
											"aria-hidden": "true"
										}), " Correo"]
									}),
									/* @__PURE__ */ T.jsxs("a", {
										href: "https://space.sypablitodp.site",
										target: "_blank",
										rel: "noopener noreferrer",
										className: "landing-text-link",
										children: [/* @__PURE__ */ T.jsx(pc, {
											size: 17,
											"aria-hidden": "true"
										}), " Web personal"]
									})
								]
							})] })]
						})
					})
				]
			}),
			/* @__PURE__ */ T.jsxs("footer", {
				className: "landing-wrap landing-footer",
				children: [/* @__PURE__ */ T.jsx("p", { children: "Space Lab · Samuel Pablo Claudio" }), /* @__PURE__ */ T.jsxs("nav", {
					"aria-label": "Enlaces del pie de página",
					children: [
						/* @__PURE__ */ T.jsx("a", {
							href: "descargas_landing.html",
							children: "Descargas"
						}),
						/* @__PURE__ */ T.jsx("a", {
							href: "#contacto",
							children: "Contacto"
						}),
						/* @__PURE__ */ T.jsx("a", {
							href: "#",
							id: "link-terms-footer",
							children: "Términos y privacidad"
						})
					]
				})]
			})
		]
	});
}
// react-ui/src/surfaces/Home.tsx
function ch() {
	return /* @__PURE__ */ T.jsxs(T.Fragment, { children: [/* @__PURE__ */ T.jsxs("div", {
		id: "home-view",
		className: "home-view hidden",
		children: [/* @__PURE__ */ T.jsxs("header", {
			className: "home-header",
			children: [/* @__PURE__ */ T.jsx("strong", {
				className: "home-context",
				children: "Mi espacio"
			}), /* @__PURE__ */ T.jsxs("div", {
				className: "home-account",
				children: [/* @__PURE__ */ T.jsx(Em, {}), /* @__PURE__ */ T.jsxs("details", {
					className: "command-menu home-account-menu",
					children: [/* @__PURE__ */ T.jsxs("summary", {
						className: "btn btn-secondary",
						"aria-label": "Menú de cuenta",
						children: [
							/* @__PURE__ */ T.jsx("span", {
								id: "home-account-avatar",
								className: "home-account-avatar",
								"aria-hidden": "true",
								children: "D"
							}),
							/* @__PURE__ */ T.jsx("span", {
								id: "home-account-name",
								children: "Docente"
							}),
							/* @__PURE__ */ T.jsx(bs, {
								size: 16,
								"aria-hidden": "true"
							})
						]
					}), /* @__PURE__ */ T.jsxs("div", {
						className: "command-menu-panel",
						role: "group",
						"aria-label": "Opciones de cuenta",
						children: [
							/* @__PURE__ */ T.jsx("p", {
								id: "home-account-plan",
								className: "command-menu-heading",
								children: "Plan docente"
							}),
							/* @__PURE__ */ T.jsxs("button", {
								type: "button",
								className: "btn btn-ghost",
								"data-home-action": "open-profile",
								children: [/* @__PURE__ */ T.jsx(Cu, {
									size: 17,
									"aria-hidden": "true"
								}), " Mi perfil"]
							}),
							/* @__PURE__ */ T.jsxs("button", {
								type: "button",
								className: "btn btn-ghost",
								"data-home-action": "view-plans",
								children: [/* @__PURE__ */ T.jsx(au, {
									size: 17,
									"aria-hidden": "true"
								}), " Ver planes"]
							}),
							/* @__PURE__ */ T.jsxs("a", {
								id: "home-admin-link",
								className: "btn btn-ghost account-admin-link",
								href: "admin.html",
								"data-admin-only": "",
								hidden: !0,
								children: [/* @__PURE__ */ T.jsx(tu, {
									size: 17,
									"aria-hidden": "true"
								}), " Panel Admin"]
							}),
							/* @__PURE__ */ T.jsxs("a", {
								className: "btn btn-ghost",
								href: "mailto:pabloclsa87@gmail.com",
								children: [/* @__PURE__ */ T.jsx(ol, {
									size: 17,
									"aria-hidden": "true"
								}), " Soporte"]
							}),
							/* @__PURE__ */ T.jsxs("button", {
								type: "button",
								id: "home-logout",
								className: "btn btn-ghost",
								children: [/* @__PURE__ */ T.jsx(il, {
									size: 17,
									"aria-hidden": "true"
								}), " Cerrar sesión"]
							})
						]
					})]
				})]
			})]
		}), /* @__PURE__ */ T.jsxs("main", {
			className: "home-main",
			id: "home-main",
			children: [
				/* @__PURE__ */ T.jsx("section", {
					className: "home-welcome",
					"aria-labelledby": "home-welcome-title",
					children: /* @__PURE__ */ T.jsxs("div", {
						className: "home-welcome-copy",
						children: [
							/* @__PURE__ */ T.jsx("h1", {
								id: "home-welcome-title",
								children: "Tu planificación"
							}),
							/* @__PURE__ */ T.jsx("p", { children: "Consulta tus sesiones y retoma la planificación de tu próxima clase." }),
							/* @__PURE__ */ T.jsxs("div", {
								className: "home-primary-actions",
								children: [
									/* @__PURE__ */ T.jsxs("button", {
										type: "button",
										id: "home-new-session",
										className: "btn btn-primary home-primary-button",
										"data-home-action": "new-session",
										children: [/* @__PURE__ */ T.jsx(wl, {
											size: 19,
											"aria-hidden": "true"
										}), /* @__PURE__ */ T.jsx("span", { children: "Crear mi primera sesión" })]
									}),
									/* @__PURE__ */ T.jsxs("button", {
										type: "button",
										id: "home-continue-session",
										className: "btn btn-alternate hidden",
										"data-home-action": "continue-session",
										children: ["Continuar último borrador", /* @__PURE__ */ T.jsx(os, {
											size: 17,
											"aria-hidden": "true"
										})]
									}),
									/* @__PURE__ */ T.jsxs("button", {
										type: "button",
										id: "home-resume-wizard",
										className: "btn btn-alternate hidden",
										"data-home-action": "resume-wizard",
										children: ["Continuar planificación", /* @__PURE__ */ T.jsx(os, {
											size: 17,
											"aria-hidden": "true"
										})]
									})
								]
							})
						]
					})
				}),
				/* @__PURE__ */ T.jsxs("dl", {
					className: "home-summary",
					"aria-label": "Resumen de la cuenta",
					children: [
						/* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsxs("dt", {
							className: "home-summary-label",
							children: [/* @__PURE__ */ T.jsx(lc, {
								size: 16,
								"aria-hidden": "true"
							}), /* @__PURE__ */ T.jsx("span", { children: "Sesiones guardadas" })]
						}), /* @__PURE__ */ T.jsx("dd", {
							id: "home-session-count",
							children: "0"
						})] }),
						/* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsxs("dt", {
							className: "home-summary-label",
							children: [/* @__PURE__ */ T.jsx(au, {
								size: 16,
								"aria-hidden": "true"
							}), /* @__PURE__ */ T.jsx("span", { children: "Créditos de IA" })]
						}), /* @__PURE__ */ T.jsx("dd", {
							id: "home-credit-count",
							children: "—"
						})] }),
						/* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsxs("dt", {
							className: "home-summary-label",
							children: [/* @__PURE__ */ T.jsx(cs, {
								size: 16,
								"aria-hidden": "true"
							}), /* @__PURE__ */ T.jsx("span", { children: "Plan actual" })]
						}), /* @__PURE__ */ T.jsx("dd", {
							id: "home-plan-name",
							children: "Docente"
						})] })
					]
				}),
				/* @__PURE__ */ T.jsx("nav", {
					className: "home-fallback-nav",
					"aria-label": "Planificación",
					children: /* @__PURE__ */ T.jsx("button", {
						type: "button",
						className: "btn btn-secondary",
						"data-open-planning": "",
						children: "Unidades y Proyectos de aprendizaje"
					})
				}),
				/* @__PURE__ */ T.jsxs("section", {
					id: "home-sessions-section",
					className: "home-section home-sessions-section",
					"aria-labelledby": "home-sessions-title",
					children: [/* @__PURE__ */ T.jsxs("div", {
						className: "home-section-heading",
						children: [/* @__PURE__ */ T.jsx("h2", {
							id: "home-sessions-title",
							children: "Mis sesiones"
						}), /* @__PURE__ */ T.jsx("button", {
							type: "button",
							id: "home-toggle-all-sessions",
							className: "btn btn-secondary btn-sm hidden",
							children: "Ver todas"
						})]
					}), /* @__PURE__ */ T.jsx("div", {
						id: "home-session-list",
						className: "home-session-list",
						"aria-live": "polite",
						children: /* @__PURE__ */ T.jsx(_m, {})
					})]
				})
			]
		})]
	}), /* @__PURE__ */ T.jsxs("dialog", {
		id: "home-plans-dialog",
		className: "home-plans-dialog",
		"aria-labelledby": "home-plans-title",
		"aria-describedby": "home-plans-description",
		children: [
			"\n",
			/* @__PURE__ */ T.jsxs("div", {
				className: "home-plans-shell",
				children: [
					"\n",
					/* @__PURE__ */ T.jsxs("header", {
						className: "home-plans-header",
						children: [
							"\n",
							/* @__PURE__ */ T.jsxs("div", { children: [
								"\n",
								/* @__PURE__ */ T.jsx("span", {
									className: "home-eyebrow",
									children: "Comparación de planes"
								}),
								"\n",
								/* @__PURE__ */ T.jsx("h2", {
									id: "home-plans-title",
									children: "Conoce qué incluye cada plan"
								}),
								"\n",
								/* @__PURE__ */ T.jsx("p", {
									id: "home-plans-description",
									children: "Conoce las diferencias antes de decidir. Los cambios de plan y los pagos todavía no están habilitados."
								}),
								"\n"
							] }),
							"\n",
							/* @__PURE__ */ T.jsxs("button", {
								type: "button",
								className: "home-plans-close",
								"data-home-action": "close-plans",
								"aria-label": "Cerrar comparación de planes",
								children: [
									"\n",
									/* @__PURE__ */ T.jsx("svg", {
										className: "ui-icon",
										"aria-hidden": "true",
										children: /* @__PURE__ */ T.jsx("use", { href: "#icon-close" })
									}),
									"\n"
								]
							}),
							"\n"
						]
					}),
					"\n",
					/* @__PURE__ */ T.jsxs("div", {
						className: "home-plans-grid",
						children: [
							"\n",
							/* @__PURE__ */ T.jsxs("article", {
								className: "home-plan-card",
								"data-plan-code": "free",
								children: [
									"\n",
									/* @__PURE__ */ T.jsxs("div", {
										className: "home-plan-card-heading",
										children: [
											"\n",
											/* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsx("span", {
												className: "home-plan-kicker",
												children: "Para comenzar"
											}), /* @__PURE__ */ T.jsx("h3", { children: "Gratuito" })] }),
											"\n",
											/* @__PURE__ */ T.jsx("span", {
												className: "home-plan-current-badge",
												hidden: !0,
												children: "Tu plan actual"
											}),
											"\n"
										]
									}),
									"\n",
									/* @__PURE__ */ T.jsx("p", {
										className: "home-plan-description",
										children: "Lo esencial para crear y guardar tus primeras sesiones."
									}),
									"\n",
									/* @__PURE__ */ T.jsxs("p", {
										className: "home-plan-credits",
										children: [/* @__PURE__ */ T.jsx("strong", { children: "30" }), /* @__PURE__ */ T.jsx("span", { children: "créditos de IA por ciclo" })]
									}),
									"\n",
									/* @__PURE__ */ T.jsxs("ul", {
										className: "home-plan-benefits",
										children: [
											"\n",
											/* @__PURE__ */ T.jsxs("li", { children: [/* @__PURE__ */ T.jsx("svg", {
												className: "ui-icon",
												"aria-hidden": "true",
												children: /* @__PURE__ */ T.jsx("use", { href: "#icon-check" })
											}), "Crear sesiones con IA"] }),
											"\n",
											/* @__PURE__ */ T.jsxs("li", { children: [/* @__PURE__ */ T.jsx("svg", {
												className: "ui-icon",
												"aria-hidden": "true",
												children: /* @__PURE__ */ T.jsx("use", { href: "#icon-check" })
											}), "Guardar tus planificaciones"] }),
											"\n",
											/* @__PURE__ */ T.jsxs("li", { children: [/* @__PURE__ */ T.jsx("svg", {
												className: "ui-icon",
												"aria-hidden": "true",
												children: /* @__PURE__ */ T.jsx("use", { href: "#icon-check" })
											}), "Exportar a Word y PDF"] }),
											"\n"
										]
									}),
									"\n",
									/* @__PURE__ */ T.jsx("span", {
										className: "home-plan-status",
										children: "En desarrollo"
									}),
									"\n"
								]
							}),
							"\n",
							/* @__PURE__ */ T.jsxs("article", {
								className: "home-plan-card",
								"data-plan-code": "beta_teacher",
								children: [
									"\n",
									/* @__PURE__ */ T.jsxs("div", {
										className: "home-plan-card-heading",
										children: [
											"\n",
											/* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsx("span", {
												className: "home-plan-kicker",
												children: "Acceso anticipado"
											}), /* @__PURE__ */ T.jsx("h3", { children: "Docente Beta" })] }),
											"\n",
											/* @__PURE__ */ T.jsx("span", {
												className: "home-plan-current-badge",
												hidden: !0,
												children: "Tu plan actual"
											}),
											"\n"
										]
									}),
									"\n",
									/* @__PURE__ */ T.jsx("p", {
										className: "home-plan-description",
										children: "Para docentes que prueban y ayudan a mejorar Space Lab."
									}),
									"\n",
									/* @__PURE__ */ T.jsxs("p", {
										className: "home-plan-credits",
										children: [/* @__PURE__ */ T.jsx("strong", { children: "100" }), /* @__PURE__ */ T.jsx("span", { children: "créditos de IA por ciclo" })]
									}),
									"\n",
									/* @__PURE__ */ T.jsxs("ul", {
										className: "home-plan-benefits",
										children: [
											"\n",
											/* @__PURE__ */ T.jsxs("li", { children: [/* @__PURE__ */ T.jsx("svg", {
												className: "ui-icon",
												"aria-hidden": "true",
												children: /* @__PURE__ */ T.jsx("use", { href: "#icon-check" })
											}), "Todo lo incluido en Gratuito"] }),
											"\n",
											/* @__PURE__ */ T.jsxs("li", { children: [/* @__PURE__ */ T.jsx("svg", {
												className: "ui-icon",
												"aria-hidden": "true",
												children: /* @__PURE__ */ T.jsx("use", { href: "#icon-check" })
											}), "Adjuntar fuentes al copiloto"] }),
											"\n",
											/* @__PURE__ */ T.jsxs("li", { children: [/* @__PURE__ */ T.jsx("svg", {
												className: "ui-icon",
												"aria-hidden": "true",
												children: /* @__PURE__ */ T.jsx("use", { href: "#icon-check" })
											}), "Acceso anticipado a novedades"] }),
											"\n"
										]
									}),
									"\n",
									/* @__PURE__ */ T.jsx("span", {
										className: "home-plan-status",
										children: "En desarrollo"
									}),
									"\n"
								]
							}),
							"\n",
							/* @__PURE__ */ T.jsxs("article", {
								className: "home-plan-card home-plan-card-featured",
								"data-plan-code": "teacher",
								children: [
									"\n",
									/* @__PURE__ */ T.jsxs("div", {
										className: "home-plan-card-heading",
										children: [
											"\n",
											/* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsx("span", {
												className: "home-plan-kicker",
												children: "Para el día a día"
											}), /* @__PURE__ */ T.jsx("h3", { children: "Docente Plus" })] }),
											"\n",
											/* @__PURE__ */ T.jsx("span", {
												className: "home-plan-current-badge",
												hidden: !0,
												children: "Tu plan actual"
											}),
											"\n"
										]
									}),
									"\n",
									/* @__PURE__ */ T.jsx("p", {
										className: "home-plan-description",
										children: "Más capacidad y herramientas para una planificación frecuente."
									}),
									"\n",
									/* @__PURE__ */ T.jsxs("p", {
										className: "home-plan-credits",
										children: [/* @__PURE__ */ T.jsx("strong", { children: "150" }), /* @__PURE__ */ T.jsx("span", { children: "créditos de IA por ciclo" })]
									}),
									"\n",
									/* @__PURE__ */ T.jsxs("ul", {
										className: "home-plan-benefits",
										children: [
											"\n",
											/* @__PURE__ */ T.jsxs("li", { children: [/* @__PURE__ */ T.jsx("svg", {
												className: "ui-icon",
												"aria-hidden": "true",
												children: /* @__PURE__ */ T.jsx("use", { href: "#icon-check" })
											}), "Todo lo incluido en Gratuito"] }),
											"\n",
											/* @__PURE__ */ T.jsxs("li", { children: [/* @__PURE__ */ T.jsx("svg", {
												className: "ui-icon",
												"aria-hidden": "true",
												children: /* @__PURE__ */ T.jsx("use", { href: "#icon-check" })
											}), "Archivos y calidad equilibrada"] }),
											"\n",
											/* @__PURE__ */ T.jsxs("li", { children: [/* @__PURE__ */ T.jsx("svg", {
												className: "ui-icon",
												"aria-hidden": "true",
												children: /* @__PURE__ */ T.jsx("use", { href: "#icon-check" })
											}), "Plantillas personalizadas"] }),
											"\n"
										]
									}),
									"\n",
									/* @__PURE__ */ T.jsx("span", {
										className: "home-plan-status",
										children: "En desarrollo"
									}),
									"\n"
								]
							}),
							"\n",
							/* @__PURE__ */ T.jsxs("article", {
								className: "home-plan-card",
								"data-plan-code": "pro",
								children: [
									"\n",
									/* @__PURE__ */ T.jsxs("div", {
										className: "home-plan-card-heading",
										children: [
											"\n",
											/* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsx("span", {
												className: "home-plan-kicker",
												children: "Máxima capacidad"
											}), /* @__PURE__ */ T.jsx("h3", { children: "Docente Pro" })] }),
											"\n",
											/* @__PURE__ */ T.jsx("span", {
												className: "home-plan-current-badge",
												hidden: !0,
												children: "Tu plan actual"
											}),
											"\n"
										]
									}),
									"\n",
									/* @__PURE__ */ T.jsx("p", {
										className: "home-plan-description",
										children: "Para un uso intensivo y las capacidades más avanzadas."
									}),
									"\n",
									/* @__PURE__ */ T.jsxs("p", {
										className: "home-plan-credits",
										children: [/* @__PURE__ */ T.jsx("strong", { children: "400" }), /* @__PURE__ */ T.jsx("span", { children: "créditos de IA por ciclo" })]
									}),
									"\n",
									/* @__PURE__ */ T.jsxs("ul", {
										className: "home-plan-benefits",
										children: [
											"\n",
											/* @__PURE__ */ T.jsxs("li", { children: [/* @__PURE__ */ T.jsx("svg", {
												className: "ui-icon",
												"aria-hidden": "true",
												children: /* @__PURE__ */ T.jsx("use", { href: "#icon-check" })
											}), "Todo lo incluido en Plus"] }),
											"\n",
											/* @__PURE__ */ T.jsxs("li", { children: [/* @__PURE__ */ T.jsx("svg", {
												className: "ui-icon",
												"aria-hidden": "true",
												children: /* @__PURE__ */ T.jsx("use", { href: "#icon-check" })
											}), "Calidad máxima de IA"] }),
											"\n",
											/* @__PURE__ */ T.jsxs("li", { children: [/* @__PURE__ */ T.jsx("svg", {
												className: "ui-icon",
												"aria-hidden": "true",
												children: /* @__PURE__ */ T.jsx("use", { href: "#icon-check" })
											}), "Acceso previsto a planificación avanzada"] }),
											"\n"
										]
									}),
									"\n",
									/* @__PURE__ */ T.jsx("span", {
										className: "home-plan-status",
										children: "En desarrollo"
									}),
									"\n"
								]
							}),
							"\n"
						]
					}),
					"\n",
					/* @__PURE__ */ T.jsxs("footer", {
						className: "home-plans-footer",
						children: [
							"\n",
							/* @__PURE__ */ T.jsx("svg", {
								className: "ui-icon",
								"aria-hidden": "true",
								children: /* @__PURE__ */ T.jsx("use", { href: "#icon-shield" })
							}),
							"\n",
							/* @__PURE__ */ T.jsxs("p", { children: [/* @__PURE__ */ T.jsx("strong", { children: "Vista informativa." }), " No se realizará ningún cobro ni cambio de plan desde esta pantalla."] }),
							"\n"
						]
					}),
					"\n"
				]
			}),
			"\n"
		]
	})] });
}
// react-ui/src/surfaces/PlanningHost.tsx
function lh() {
	return /* @__PURE__ */ T.jsxs(T.Fragment, { children: [
		" ",
		/* @__PURE__ */ T.jsx("dialog", {
			id: "planning-dialog",
			className: "planning-dialog",
			"aria-labelledby": "planning-title"
		}),
		"\n"
	] });
}
// react-ui/src/surfaces/SessionToolbar.tsx
function V({ name: e }) {
	return /* @__PURE__ */ T.jsx("svg", {
		className: "ui-icon",
		"aria-hidden": "true",
		children: /* @__PURE__ */ T.jsx("use", { href: `#icon-${e}` })
	});
}
function uh({ label: e, children: t }) {
	return /* @__PURE__ */ T.jsxs("details", {
		className: "command-menu toolbar-menu",
		children: [/* @__PURE__ */ T.jsxs("summary", {
			className: "btn btn-ghost toolbar-btn",
			children: [e, /* @__PURE__ */ T.jsx(bs, {
				className: "command-menu-chevron",
				size: 14,
				"aria-hidden": "true"
			})]
		}), /* @__PURE__ */ T.jsx("div", {
			className: "command-menu-panel",
			role: "group",
			"aria-label": e,
			children: t
		})]
	});
}
var dh = [
	{
		id: "left",
		label: "Alinear a la izquierda",
		Icon: _u
	},
	{
		id: "center",
		label: "Centrar",
		Icon: du
	},
	{
		id: "right",
		label: "Alinear a la derecha",
		Icon: pu
	},
	{
		id: "justify",
		label: "Justificar",
		Icon: hu
	}
];
function fh() {
	return /* @__PURE__ */ T.jsxs("div", {
		className: "preview-toolbar no-print",
		"aria-label": "Herramientas del documento",
		role: "group",
		children: [
			/* @__PURE__ */ T.jsxs("div", {
				className: "toolbar-group toolbar-format",
				role: "group",
				"aria-label": "Historial y formato de texto",
				children: [
					/* @__PURE__ */ T.jsx("button", {
						type: "button",
						id: "btn-format-undo",
						className: "btn btn-ghost toolbar-btn",
						title: "Deshacer (Ctrl+Z)",
						"aria-label": "Deshacer",
						children: /* @__PURE__ */ T.jsx(V, { name: "undo" })
					}),
					/* @__PURE__ */ T.jsx("button", {
						type: "button",
						id: "btn-format-redo",
						className: "btn btn-ghost toolbar-btn",
						title: "Rehacer (Ctrl+Y)",
						"aria-label": "Rehacer",
						children: /* @__PURE__ */ T.jsx(V, { name: "redo" })
					}),
					/* @__PURE__ */ T.jsx("button", {
						type: "button",
						id: "btn-format-bold",
						className: "btn btn-ghost toolbar-btn",
						title: "Negrita (Ctrl+B)",
						"aria-label": "Negrita",
						"aria-pressed": "false",
						children: "B"
					}),
					/* @__PURE__ */ T.jsx("button", {
						type: "button",
						id: "btn-format-italic",
						className: "btn btn-ghost toolbar-btn",
						title: "Cursiva (Ctrl+I)",
						"aria-label": "Cursiva",
						"aria-pressed": "false",
						children: "I"
					}),
					/* @__PURE__ */ T.jsx("button", {
						type: "button",
						id: "btn-format-underline",
						className: "btn btn-ghost toolbar-btn",
						title: "Subrayado (Ctrl+U)",
						"aria-label": "Subrayado",
						"aria-pressed": "false",
						children: "U"
					}),
					/* @__PURE__ */ T.jsxs(uh, {
						label: "Formato",
						children: [
							/* @__PURE__ */ T.jsxs("div", {
								className: "toolbar-options",
								children: [
									/* @__PURE__ */ T.jsx("p", {
										className: "command-menu-heading",
										children: "Listas"
									}),
									/* @__PURE__ */ T.jsxs("button", {
										type: "button",
										id: "btn-format-list-bullet",
										className: "btn btn-ghost",
										children: [/* @__PURE__ */ T.jsx(V, { name: "list" }), " Lista de viñetas"]
									}),
									/* @__PURE__ */ T.jsxs("button", {
										type: "button",
										id: "btn-format-list-number",
										className: "btn btn-ghost",
										children: [/* @__PURE__ */ T.jsx(Tc, {
											size: 17,
											"aria-hidden": "true"
										}), " Lista numerada"]
									})
								]
							}),
							/* @__PURE__ */ T.jsxs("div", {
								className: "toolbar-options",
								children: [/* @__PURE__ */ T.jsx("p", {
									className: "command-menu-heading",
									children: "Alineación"
								}), dh.map(({ id: e, label: t, Icon: n }) => /* @__PURE__ */ T.jsxs("button", {
									type: "button",
									id: `btn-format-align-${e}`,
									className: "btn btn-ghost",
									children: [
										/* @__PURE__ */ T.jsx(n, {
											size: 17,
											"aria-hidden": "true"
										}),
										" ",
										t
									]
								}, e))]
							}),
							/* @__PURE__ */ T.jsxs("div", {
								className: "toolbar-options",
								children: [
									/* @__PURE__ */ T.jsxs("label", {
										className: "toolbar-color-row",
										htmlFor: "btn-format-forecolor",
										children: ["Color de letra", /* @__PURE__ */ T.jsx("input", {
											type: "color",
											id: "btn-format-forecolor",
											defaultValue: "#000000",
											"aria-label": "Color de letra"
										})]
									}),
									/* @__PURE__ */ T.jsxs("label", {
										className: "toolbar-color-row",
										htmlFor: "btn-format-backcolor",
										children: ["Resaltado", /* @__PURE__ */ T.jsx("input", {
											type: "color",
											id: "btn-format-backcolor",
											defaultValue: "#ffff00",
											"aria-label": "Color de resaltado"
										})]
									}),
									/* @__PURE__ */ T.jsxs("button", {
										type: "button",
										id: "btn-clean-format",
										className: "btn btn-ghost",
										children: [/* @__PURE__ */ T.jsx(V, { name: "clean" }), " Limpiar formato"]
									})
								]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ T.jsx("div", {
				className: "toolbar-group",
				role: "group",
				"aria-label": "Diseño de página",
				children: /* @__PURE__ */ T.jsxs("button", {
					type: "button",
					className: "btn btn-ghost toolbar-btn",
					id: "btn-design-a4",
					popoverTarget: "design-a4-popover",
					children: [/* @__PURE__ */ T.jsx(V, { name: "sliders" }), " Diseño A4"]
				})
			}),
			/* @__PURE__ */ T.jsx("div", {
				className: "toolbar-group",
				role: "group",
				"aria-label": "Herramientas de tabla",
				children: /* @__PURE__ */ T.jsxs(uh, {
					label: "Tabla",
					children: [/* @__PURE__ */ T.jsxs("button", {
						type: "button",
						id: "btn-table-row-insert",
						className: "btn btn-ghost",
						"aria-label": "Insertar fila debajo",
						children: [/* @__PURE__ */ T.jsx(V, { name: "plus" }), " Insertar fila debajo"]
					}), /* @__PURE__ */ T.jsxs("button", {
						type: "button",
						id: "btn-table-row-delete",
						className: "btn btn-ghost command-destructive",
						"aria-label": "Eliminar fila actual",
						children: [/* @__PURE__ */ T.jsx(V, { name: "minus" }), " Eliminar fila actual"]
					})]
				})
			}),
			/* @__PURE__ */ T.jsx("div", {
				className: "toolbar-group toolbar-ai",
				role: "group",
				"aria-label": "Copiloto IA",
				children: /* @__PURE__ */ T.jsxs(uh, {
					label: "Copiloto IA",
					children: [
						/* @__PURE__ */ T.jsxs("button", {
							type: "button",
							id: "btn-ai-rubrica",
							className: "btn btn-ghost",
							children: [/* @__PURE__ */ T.jsx(V, { name: "target" }), " Crear rúbrica"]
						}),
						/* @__PURE__ */ T.jsxs("button", {
							type: "button",
							id: "btn-ai-improve-text",
							className: "btn btn-ghost",
							children: [/* @__PURE__ */ T.jsx(V, { name: "edit" }), " Mejorar redacción"]
						}),
						/* @__PURE__ */ T.jsxs("button", {
							type: "button",
							id: "btn-toolbar-ficha-prompt",
							className: "btn btn-ghost",
							children: [/* @__PURE__ */ T.jsx(V, { name: "file" }), " Preparar ficha con IA"]
						})
					]
				})
			})
		]
	});
}
// react-ui/src/surfaces/EditorHeader.tsx
function ph() {
	return /* @__PURE__ */ T.jsxs("header", {
		className: "app-header editor-header",
		children: [
			/* @__PURE__ */ T.jsxs("div", {
				className: "editor-context",
				children: [
					/* @__PURE__ */ T.jsx("button", {
						id: "btn-home-nav",
						type: "button",
						className: "btn btn-ghost",
						"data-action": "view-home",
						hidden: !0,
						title: "Mi espacio",
						"aria-label": "Volver a Mi espacio",
						children: /* @__PURE__ */ T.jsx(is, {
							size: 18,
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ T.jsx("button", {
						type: "button",
						className: "btn btn-ghost editor-home-brand",
						"data-action": "view-landing",
						"aria-label": "Volver a la portada",
						children: /* @__PURE__ */ T.jsx("img", {
							src: "assets/favicon.svg",
							alt: "",
							width: "26",
							height: "26"
						})
					}),
					/* @__PURE__ */ T.jsx("h1", {
						id: "session-context-title",
						className: "header-context-title",
						children: "Nueva sesión"
					}),
					/* @__PURE__ */ T.jsxs("div", {
						className: "save-indicator",
						id: "save-indicator",
						role: "status",
						"aria-live": "polite",
						children: [/* @__PURE__ */ T.jsx("span", { className: "save-dot" }), /* @__PURE__ */ T.jsx("span", {
							className: "save-text",
							children: "Sin cambios"
						})]
					})
				]
			}),
			/* @__PURE__ */ T.jsxs("div", {
				className: "editor-mode-switch",
				role: "group",
				"aria-label": "Modo del documento",
				children: [/* @__PURE__ */ T.jsxs("button", {
					type: "button",
					id: "btn-toggle-edit",
					className: "btn btn-ghost",
					"aria-pressed": "true",
					children: [/* @__PURE__ */ T.jsx(V, { name: "edit" }), " Editar"]
				}), /* @__PURE__ */ T.jsxs("button", {
					type: "button",
					id: "btn-preview",
					className: "btn btn-ghost",
					"aria-pressed": "false",
					children: [/* @__PURE__ */ T.jsx(V, { name: "eye" }), " Vista previa"]
				})]
			}),
			/* @__PURE__ */ T.jsxs("nav", {
				className: "editor-commands",
				"aria-label": "Acciones de sesión",
				children: [
					/* @__PURE__ */ T.jsxs("details", {
						id: "file-command-menu",
						className: "command-menu",
						children: [/* @__PURE__ */ T.jsxs("summary", {
							className: "btn btn-ghost",
							children: ["Archivo", /* @__PURE__ */ T.jsx(V, { name: "chevron-down" })]
						}), /* @__PURE__ */ T.jsxs("div", {
							className: "command-menu-panel",
							role: "group",
							"aria-label": "Archivo",
							children: [
								/* @__PURE__ */ T.jsxs("button", {
									type: "button",
									id: "btn-save",
									className: "btn btn-ghost",
									children: [/* @__PURE__ */ T.jsx(V, { name: "save" }), " Guardar"]
								}),
								/* @__PURE__ */ T.jsxs("button", {
									type: "button",
									id: "btn-save-as",
									className: "btn btn-ghost",
									children: [/* @__PURE__ */ T.jsx(V, { name: "save" }), " Guardar como…"]
								}),
								/* @__PURE__ */ T.jsxs("button", {
									type: "button",
									id: "btn-load",
									className: "btn btn-ghost",
									children: [/* @__PURE__ */ T.jsx(V, { name: "folder" }), " Cargar sesión"]
								}),
								/* @__PURE__ */ T.jsxs("button", {
									type: "button",
									id: "btn-import-json",
									className: "btn btn-ghost",
									children: [/* @__PURE__ */ T.jsx(V, { name: "upload" }), " Importar JSON"]
								}),
								/* @__PURE__ */ T.jsx("input", {
									type: "file",
									id: "input-import-file",
									className: "hidden",
									accept: ".json"
								}),
								/* @__PURE__ */ T.jsx("span", {
									className: "command-menu-separator",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ T.jsx("button", {
									type: "button",
									id: "btn-new",
									className: "btn btn-ghost command-destructive",
									children: "Limpiar formulario"
								}),
								/* @__PURE__ */ T.jsx("button", {
									type: "button",
									id: "btn-close-session",
									className: "btn btn-ghost command-destructive",
									children: "Cerrar y crear nueva sesión"
								})
							]
						})]
					}),
					/* @__PURE__ */ T.jsxs("details", {
						id: "export-command-menu",
						className: "command-menu",
						children: [/* @__PURE__ */ T.jsxs("summary", {
							className: "btn btn-primary",
							children: [
								/* @__PURE__ */ T.jsx(V, { name: "download" }),
								" Exportar",
								/* @__PURE__ */ T.jsx(V, { name: "chevron-down" })
							]
						}), /* @__PURE__ */ T.jsxs("div", {
							className: "command-menu-panel",
							role: "group",
							"aria-label": "Exportar sesión",
							children: [
								/* @__PURE__ */ T.jsxs("button", {
									type: "button",
									id: "btn-export-word",
									className: "btn btn-word",
									children: [/* @__PURE__ */ T.jsx(V, { name: "file" }), /* @__PURE__ */ T.jsx("span", {
										className: "btn-label",
										children: "Word (.docx)"
									})]
								}),
								/* @__PURE__ */ T.jsx("p", {
									id: "editor-engine-status",
									className: "command-menu-heading",
									role: "status",
									children: "Comprobando motor local…"
								}),
								/* @__PURE__ */ T.jsxs("a", {
									id: "btn-download-engine",
									className: "btn btn-ghost",
									href: "descargas_landing.html",
									children: [/* @__PURE__ */ T.jsx(V, { name: "download" }), /* @__PURE__ */ T.jsx("span", {
										className: "btn-label",
										children: "Descargar motor local"
									})]
								}),
								/* @__PURE__ */ T.jsx("span", {
									className: "command-menu-separator",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ T.jsxs("button", {
									type: "button",
									id: "btn-export-pdf",
									className: "btn btn-pdf",
									children: [/* @__PURE__ */ T.jsx(V, { name: "file" }), /* @__PURE__ */ T.jsx("span", {
										className: "btn-label",
										children: "PDF (A4)"
									})]
								}),
								/* @__PURE__ */ T.jsxs("button", {
									type: "button",
									id: "btn-export-json",
									className: "btn btn-ghost",
									children: [/* @__PURE__ */ T.jsx(V, { name: "download" }), /* @__PURE__ */ T.jsx("span", {
										className: "btn-label",
										children: "Respaldo JSON"
									})]
								})
							]
						})]
					}),
					/* @__PURE__ */ T.jsxs("button", {
						type: "button",
						id: "ai-credit-indicator",
						className: "btn btn-ghost ai-credit-indicator",
						"data-action": "open-plans",
						role: "status",
						hidden: !0,
						title: "Ver créditos de IA y planes",
						children: [/* @__PURE__ */ T.jsx(V, { name: "sparkles" }), /* @__PURE__ */ T.jsx("span", {
							id: "ai-credit-indicator-text",
							children: "-- créditos"
						})]
					}),
					/* @__PURE__ */ T.jsxs("details", {
						className: "command-menu editor-account-menu",
						children: [/* @__PURE__ */ T.jsxs("summary", {
							className: "btn btn-ghost",
							"aria-label": "Cuenta y tema",
							children: [/* @__PURE__ */ T.jsx(V, { name: "user" }), /* @__PURE__ */ T.jsx(V, { name: "chevron-down" })]
						}), /* @__PURE__ */ T.jsxs("div", {
							className: "command-menu-panel",
							role: "group",
							"aria-label": "Cuenta y tema",
							children: [
								/* @__PURE__ */ T.jsxs("div", {
									id: "header-user-badge",
									className: "header-user-badge",
									"aria-label": "Perfil y créditos del docente",
									hidden: !0,
									children: [/* @__PURE__ */ T.jsx("div", {
										className: "user-avatar-badge",
										id: "header-user-avatar",
										"aria-hidden": "true",
										children: "--"
									}), /* @__PURE__ */ T.jsxs("div", {
										className: "user-details-col",
										children: [
											/* @__PURE__ */ T.jsx("strong", {
												className: "user-display-name",
												id: "header-user-name",
												children: "Docente"
											}),
											/* @__PURE__ */ T.jsx("span", {
												className: "user-plan-tag",
												id: "header-user-plan",
												children: "Plan docente"
											}),
											/* @__PURE__ */ T.jsx("span", {
												className: "user-credits-text",
												id: "header-user-credits",
												children: "-- créditos IA"
											})
										]
									})]
								}),
								/* @__PURE__ */ T.jsxs("button", {
									type: "button",
									id: "btn-editor-profile",
									className: "btn btn-ghost",
									"data-action": "open-profile",
									hidden: !0,
									children: [/* @__PURE__ */ T.jsx(V, { name: "user" }), " Mi perfil"]
								}),
								/* @__PURE__ */ T.jsxs("button", {
									type: "button",
									id: "btn-editor-plans",
									className: "btn btn-ghost",
									"data-action": "open-plans",
									hidden: !0,
									children: [/* @__PURE__ */ T.jsx(V, { name: "sparkles" }), " Ver planes"]
								}),
								/* @__PURE__ */ T.jsxs("label", {
									className: "theme-picker",
									htmlFor: "theme-preference",
									children: [/* @__PURE__ */ T.jsx("span", { children: "Apariencia" }), /* @__PURE__ */ T.jsxs("select", {
										id: "theme-preference",
										"aria-label": "Tema de la aplicación",
										children: [
											/* @__PURE__ */ T.jsx("option", {
												value: "system",
												children: "Sistema"
											}),
											/* @__PURE__ */ T.jsx("option", {
												value: "light",
												children: "Claro"
											}),
											/* @__PURE__ */ T.jsx("option", {
												value: "dark",
												children: "Oscuro"
											})
										]
									})]
								}),
								/* @__PURE__ */ T.jsxs("a", {
									href: "mailto:pabloclsa87@gmail.com",
									className: "btn btn-ghost",
									children: [/* @__PURE__ */ T.jsx(V, { name: "mail" }), " Soporte"]
								}),
								/* @__PURE__ */ T.jsx("div", {
									id: "auth-header-container",
									className: "auth-header-container",
									children: /* @__PURE__ */ T.jsx(vm, {})
								})
							]
						})]
					}),
					/* @__PURE__ */ T.jsx("button", {
						id: "btn-menu-mobile",
						type: "button",
						className: "btn btn-ghost mobile-only",
						"aria-label": "Abrir planificación",
						title: "Abrir planificación",
						"aria-expanded": "false",
						"aria-controls": "sidebar",
						children: /* @__PURE__ */ T.jsx(V, { name: "menu" })
					})
				]
			})
		]
	});
}
// react-ui/src/surfaces/QuickSession.tsx
function mh() {
	return /* @__PURE__ */ T.jsxs(T.Fragment, { children: [
		" ",
		/* @__PURE__ */ T.jsxs("div", {
			className: "session-mode-switch",
			role: "group",
			"aria-label": "Modo del generador",
			children: [
				"\n",
				/* @__PURE__ */ T.jsx("button", {
					type: "button",
					className: "btn btn-ghost",
					id: "session-mode-quick",
					"aria-pressed": "false",
					children: "Modo rápido · 3 pasos"
				}),
				"\n",
				/* @__PURE__ */ T.jsx("button", {
					type: "button",
					className: "btn btn-ghost",
					id: "session-mode-advanced",
					"aria-pressed": "true",
					children: "Modo avanzado"
				}),
				"\n"
			]
		}),
		"\n",
		/* @__PURE__ */ T.jsxs("section", {
			id: "quick-session",
			hidden: !0,
			"aria-label": "Asistente rápido de sesiones",
			children: [
				"\n",
				/* @__PURE__ */ T.jsxs("nav", {
					className: "quick-steps",
					"aria-label": "Pasos del modo rápido",
					children: [
						"\n",
						/* @__PURE__ */ T.jsx("button", {
							type: "button",
							"data-quick-step": "1",
							"aria-current": "step",
							children: "1. Datos"
						}),
						"\n",
						/* @__PURE__ */ T.jsx("button", {
							type: "button",
							"data-quick-step": "2",
							children: "2. Aprendizajes"
						}),
						"\n",
						/* @__PURE__ */ T.jsx("button", {
							type: "button",
							"data-quick-step": "3",
							children: "3. Revisar"
						}),
						"\n"
					]
				}),
				"\n",
				/* @__PURE__ */ T.jsx("p", {
					id: "quick-step-status",
					className: "curriculum-help",
					role: "status",
					children: "Paso 1 de 3"
				}),
				"\n",
				/* @__PURE__ */ T.jsx("div", {
					id: "quick-errors",
					className: "quick-notice",
					role: "alert",
					hidden: !0
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("section", {
					"data-quick-panel": "1",
					"aria-labelledby": "quick-title-1",
					children: [
						"\n",
						/* @__PURE__ */ T.jsx("h3", {
							id: "quick-title-1",
							tabIndex: -1,
							children: "Datos de tu sesión"
						}),
						"\n",
						/* @__PURE__ */ T.jsx("p", { children: "Define qué enseñarás y a quiénes. Los datos de tu institución son opcionales." }),
						"\n",
						/* @__PURE__ */ T.jsx("div", {
							id: "quick-data-fields",
							className: "quick-field-grid"
						}),
						"\n",
						/* @__PURE__ */ T.jsxs("details", {
							className: "form-disclosure",
							children: [/* @__PURE__ */ T.jsx("summary", { children: "Datos institucionales y de aula (opcionales)" }), /* @__PURE__ */ T.jsx("div", {
								id: "quick-institution-fields",
								className: "form-disclosure-content"
							})]
						}),
						"\n"
					]
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("section", {
					"data-quick-panel": "2",
					hidden: !0,
					"aria-labelledby": "quick-title-2",
					children: [
						"\n",
						/* @__PURE__ */ T.jsx("h3", {
							id: "quick-title-2",
							tabIndex: -1,
							children: "Aprendizajes y propuestas"
						}),
						"\n",
						/* @__PURE__ */ T.jsx("p", {
							id: "quick-curriculum-status",
							role: "status",
							children: "Comprobando cobertura curricular…"
						}),
						"\n",
						/* @__PURE__ */ T.jsx("p", { children: "El selector muestra referencias del catálogo. Los textos manuales o completados por IA requieren cotejo y no se convierten automáticamente en información oficial." }),
						"\n",
						/* @__PURE__ */ T.jsx("div", { id: "quick-learning-fields" }),
						"\n",
						/* @__PURE__ */ T.jsxs("details", {
							className: "form-disclosure",
							children: [/* @__PURE__ */ T.jsx("summary", { children: "Desempeños y procedencia del catálogo" }), /* @__PURE__ */ T.jsx("div", {
								id: "quick-official-performances",
								className: "form-disclosure-content"
							})]
						}),
						"\n",
						/* @__PURE__ */ T.jsx("div", { id: "quick-proposal-fields" }),
						"\n"
					]
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("section", {
					"data-quick-panel": "3",
					hidden: !0,
					"aria-labelledby": "quick-title-3",
					children: [
						"\n",
						/* @__PURE__ */ T.jsx("h3", {
							id: "quick-title-3",
							tabIndex: -1,
							children: "Revisar y generar"
						}),
						"\n",
						/* @__PURE__ */ T.jsx("dl", { id: "quick-review" }),
						"\n",
						/* @__PURE__ */ T.jsx("h4", { children: "Coherencia curricular y advertencias" }),
						"\n",
						/* @__PURE__ */ T.jsx("ul", {
							id: "quick-warnings",
							className: "quick-notice"
						}),
						"\n",
						/* @__PURE__ */ T.jsx("p", { children: "Las actividades, criterios y evidencias son propuestas para revisión docente. Puedes generar sin registrar alumnos. La generación usa tu cuenta y está sujeta a tus límites y créditos de IA." }),
						"\n",
						/* @__PURE__ */ T.jsxs("details", {
							className: "form-disclosure",
							children: [/* @__PURE__ */ T.jsx("summary", { children: "Copiloto, referencias y opciones de generación" }), /* @__PURE__ */ T.jsx("div", {
								id: "quick-ai-options",
								className: "form-disclosure-content"
							})]
						}),
						"\n",
						/* @__PURE__ */ T.jsxs("details", {
							className: "form-disclosure",
							children: [/* @__PURE__ */ T.jsx("summary", { children: "Diseño del documento" }), /* @__PURE__ */ T.jsx("div", {
								id: "quick-design-options",
								className: "form-disclosure-content"
							})]
						}),
						"\n",
						/* @__PURE__ */ T.jsxs("details", {
							className: "form-disclosure",
							children: [/* @__PURE__ */ T.jsx("summary", { children: "Alumnos (opcional)" }), /* @__PURE__ */ T.jsx("div", {
								id: "quick-student-options",
								className: "form-disclosure-content"
							})]
						}),
						"\n",
						/* @__PURE__ */ T.jsxs("details", {
							className: "form-disclosure",
							children: [/* @__PURE__ */ T.jsx("summary", { children: "Fichas y material de aplicación" }), /* @__PURE__ */ T.jsx("div", {
								id: "quick-worksheet-options",
								className: "form-disclosure-content"
							})]
						}),
						"\n"
					]
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("div", {
					className: "quick-navigation",
					children: [
						"\n",
						/* @__PURE__ */ T.jsx("button", {
							type: "button",
							className: "btn btn-ghost",
							id: "quick-back",
							disabled: !0,
							children: "Anterior"
						}),
						"\n",
						/* @__PURE__ */ T.jsx("button", {
							type: "button",
							className: "btn btn-primary",
							id: "quick-next",
							children: "Continuar"
						}),
						"\n"
					]
				}),
				"\n"
			]
		}),
		"\n"
	] });
}
// react-ui/src/surfaces/SessionPreview.tsx
function hh() {
	return /* @__PURE__ */ T.jsxs(T.Fragment, { children: [
		" ",
		"\n",
		/* @__PURE__ */ T.jsxs("section", {
			id: "preview-area",
			className: "preview-area",
			children: [
				"\n",
				"\n",
				/* @__PURE__ */ T.jsxs("div", {
					id: "empty-state",
					className: "empty-state editor-empty",
					children: [/* @__PURE__ */ T.jsxs("div", {
						className: "empty-state-copy",
						children: [
							/* @__PURE__ */ T.jsx("h2", {
								className: "empty-title",
								children: "El documento de tu sesión"
							}),
							/* @__PURE__ */ T.jsx("p", {
								className: "empty-text",
								children: "Completa los datos y genera una propuesta para editarla aquí y exportarla a Word o PDF."
							}),
							/* @__PURE__ */ T.jsxs("button", {
								type: "button",
								id: "btn-empty-start",
								className: "btn btn-primary empty-primary-action",
								children: ["Comenzar a planificar ", /* @__PURE__ */ T.jsx(V, { name: "arrow-right" })]
							})
						]
					}), /* @__PURE__ */ T.jsxs("ol", {
						className: "editor-empty-steps",
						"aria-label": "Pasos para crear una sesión",
						children: [
							/* @__PURE__ */ T.jsx("li", { children: "Completa el contexto de la clase." }),
							/* @__PURE__ */ T.jsx("li", { children: "Selecciona los aprendizajes y genera una propuesta." }),
							/* @__PURE__ */ T.jsx("li", { children: "Revisa la hoja A4 antes de exportar." })
						]
					})]
				}),
				/* @__PURE__ */ T.jsxs("div", {
					id: "print-preview",
					className: "print-preview hidden",
					children: [
						"\n",
						/* @__PURE__ */ T.jsxs("nav", {
							id: "linked-planning-context",
							className: "linked-planning-context no-print hidden",
							"aria-label": "Origen de la sesión",
							children: [
								"\n",
								/* @__PURE__ */ T.jsx("button", {
									type: "button",
									id: "btn-return-planning",
									className: "btn btn-ghost btn-sm",
									children: "← Volver a planificación"
								}),
								"\n",
								/* @__PURE__ */ T.jsxs("div", {
									className: "linked-planning-copy",
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("span", {
											id: "linked-planning-title",
											className: "linked-planning-title"
										}),
										"\n",
										/* @__PURE__ */ T.jsx("span", {
											id: "linked-planning-position",
											className: "linked-planning-position"
										}),
										"\n"
									]
								}),
								"\n"
							]
						}),
						"\n",
						"\n",
						/* @__PURE__ */ T.jsx(fh, {}),
						/* @__PURE__ */ T.jsxs("div", {
							id: "time-balance-warning",
							className: "time-balance-banner no-print hidden",
							role: "status",
							children: [/* @__PURE__ */ T.jsx(V, { name: "alert" }), /* @__PURE__ */ T.jsx("span", { id: "time-balance-warning-text" })]
						}),
						/* @__PURE__ */ T.jsx("div", {
							className: "sheet-scroll",
							tabIndex: 0,
							role: "region",
							"aria-label": "Hoja A4",
							children: /* @__PURE__ */ T.jsx("div", {
								className: "sheet-stage",
								children: /* @__PURE__ */ T.jsx("div", {
									id: "session-sheet",
									className: "session-sheet a4-page"
								})
							})
						}),
						"\n"
					]
				}),
				"\n"
			]
		}),
		"\n"
	] });
}
// react-ui/src/surfaces/SessionEditor.tsx
function gh() {
	return /* @__PURE__ */ T.jsxs(T.Fragment, { children: [
		" ",
		"\n",
		/* @__PURE__ */ T.jsxs("div", {
			id: "app-view",
			className: "app-wrapper hidden",
			children: [
				"\n",
				"\n",
				/* @__PURE__ */ T.jsx(ph, {}),
				/* @__PURE__ */ T.jsxs("main", {
					className: "app-main",
					children: [
						"\n",
						/* @__PURE__ */ T.jsxs("nav", {
							id: "workflow-rail",
							className: "workflow-rail",
							"aria-label": "Flujo de creación",
							children: [
								"\n",
								/* @__PURE__ */ T.jsxs("button", {
									id: "btn-toggle-rail",
									className: "workflow-rail-brand",
									type: "button",
									"aria-label": "Mostrar nombres de las etapas",
									"aria-expanded": "false",
									"aria-controls": "workflow-tabs",
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("svg", {
											className: "ui-icon",
											"aria-hidden": "true",
											children: /* @__PURE__ */ T.jsx("use", { href: "#icon-menu" })
										}),
										"\n",
										/* @__PURE__ */ T.jsx("span", { children: "Etapas" }),
										"\n"
									]
								}),
								"\n",
								/* @__PURE__ */ T.jsxs("div", {
									id: "workflow-controls",
									children: [
										/* @__PURE__ */ T.jsxs("button", {
											type: "button",
											id: "quick-open-planner",
											className: "btn btn-ghost",
											"aria-controls": "sidebar",
											"aria-label": "Editar datos",
											title: "Editar datos",
											children: [/* @__PURE__ */ T.jsx("svg", {
												className: "ui-icon",
												"aria-hidden": "true",
												children: /* @__PURE__ */ T.jsx("use", { href: "#icon-edit" })
											}), /* @__PURE__ */ T.jsx("span", {
												className: "workflow-quick-label",
												children: "Editar datos"
											})]
										}),
										"\n",
										/* @__PURE__ */ T.jsxs("div", {
											id: "workflow-tabs",
											className: "sidebar-tabs",
											role: "group",
											"aria-label": "Secciones de la sesión",
											children: [
												"\n",
												/* @__PURE__ */ T.jsxs("button", {
													type: "button",
													className: "sidebar-tab active",
													"data-tab": "tab-ai",
													"aria-label": "Copiloto, en curso",
													"aria-current": "step",
													"aria-controls": "tab-ai",
													children: [
														"\n",
														/* @__PURE__ */ T.jsx("span", {
															className: "tab-step",
															children: "01"
														}),
														"\n",
														/* @__PURE__ */ T.jsx("svg", {
															className: "ui-icon tab-icon",
															"aria-hidden": "true",
															children: /* @__PURE__ */ T.jsx("use", { href: "#icon-sparkles" })
														}),
														"\n",
														/* @__PURE__ */ T.jsxs("span", {
															className: "tab-copy",
															children: [/* @__PURE__ */ T.jsx("span", {
																className: "tab-text",
																children: "Copiloto"
															}), /* @__PURE__ */ T.jsx("span", {
																className: "tab-state",
																children: "En curso"
															})]
														}),
														"\n"
													]
												}),
												"\n",
												/* @__PURE__ */ T.jsxs("button", {
													type: "button",
													className: "sidebar-tab",
													"data-tab": "tab-general",
													"aria-label": "Datos, pendiente",
													"aria-controls": "tab-general",
													children: [
														"\n",
														/* @__PURE__ */ T.jsx("span", {
															className: "tab-step",
															children: "02"
														}),
														"\n",
														/* @__PURE__ */ T.jsx("svg", {
															className: "ui-icon tab-icon",
															"aria-hidden": "true",
															children: /* @__PURE__ */ T.jsx("use", { href: "#icon-building" })
														}),
														"\n",
														/* @__PURE__ */ T.jsxs("span", {
															className: "tab-copy",
															children: [/* @__PURE__ */ T.jsx("span", {
																className: "tab-text",
																children: "Datos"
															}), /* @__PURE__ */ T.jsx("span", {
																className: "tab-state",
																children: "Pendiente"
															})]
														}),
														"\n"
													]
												}),
												"\n",
												/* @__PURE__ */ T.jsxs("button", {
													type: "button",
													className: "sidebar-tab",
													"data-tab": "tab-propositos",
													"aria-label": "Propósitos, pendiente",
													"aria-controls": "tab-propositos",
													children: [
														"\n",
														/* @__PURE__ */ T.jsx("span", {
															className: "tab-step",
															children: "03"
														}),
														"\n",
														/* @__PURE__ */ T.jsx("svg", {
															className: "ui-icon tab-icon",
															"aria-hidden": "true",
															children: /* @__PURE__ */ T.jsx("use", { href: "#icon-target" })
														}),
														"\n",
														/* @__PURE__ */ T.jsxs("span", {
															className: "tab-copy",
															children: [/* @__PURE__ */ T.jsx("span", {
																className: "tab-text",
																children: "Propósitos"
															}), /* @__PURE__ */ T.jsx("span", {
																className: "tab-state",
																children: "Pendiente"
															})]
														}),
														"\n"
													]
												}),
												"\n",
												/* @__PURE__ */ T.jsxs("button", {
													type: "button",
													className: "sidebar-tab",
													"data-tab": "tab-design",
													"aria-label": "Diseño, pendiente",
													"aria-controls": "tab-design",
													children: [
														"\n",
														/* @__PURE__ */ T.jsx("span", {
															className: "tab-step",
															children: "04"
														}),
														"\n",
														/* @__PURE__ */ T.jsx("svg", {
															className: "ui-icon tab-icon",
															"aria-hidden": "true",
															children: /* @__PURE__ */ T.jsx("use", { href: "#icon-sliders" })
														}),
														"\n",
														/* @__PURE__ */ T.jsxs("span", {
															className: "tab-copy",
															children: [/* @__PURE__ */ T.jsx("span", {
																className: "tab-text",
																children: "Diseño"
															}), /* @__PURE__ */ T.jsx("span", {
																className: "tab-state",
																children: "Pendiente"
															})]
														}),
														"\n"
													]
												}),
												"\n",
												/* @__PURE__ */ T.jsxs("button", {
													type: "button",
													className: "sidebar-tab",
													"data-tab": "tab-alumnos",
													"aria-label": "Alumnos, pendiente",
													"aria-controls": "tab-alumnos",
													children: [
														"\n",
														/* @__PURE__ */ T.jsx("span", {
															className: "tab-step",
															children: "05"
														}),
														"\n",
														/* @__PURE__ */ T.jsx("svg", {
															className: "ui-icon tab-icon",
															"aria-hidden": "true",
															children: /* @__PURE__ */ T.jsx("use", { href: "#icon-users" })
														}),
														"\n",
														/* @__PURE__ */ T.jsxs("span", {
															className: "tab-copy",
															children: [/* @__PURE__ */ T.jsx("span", {
																className: "tab-text",
																children: "Alumnos"
															}), /* @__PURE__ */ T.jsx("span", {
																className: "tab-state",
																children: "Pendiente"
															})]
														}),
														"\n"
													]
												}),
												"\n",
												/* @__PURE__ */ T.jsxs("button", {
													type: "button",
													className: "sidebar-tab",
													"data-tab": "tab-fichas",
													"aria-label": "Fichas, pendiente",
													"aria-controls": "tab-fichas",
													children: [
														"\n",
														/* @__PURE__ */ T.jsx("span", {
															className: "tab-step",
															children: "06"
														}),
														"\n",
														/* @__PURE__ */ T.jsx("svg", {
															className: "ui-icon tab-icon",
															"aria-hidden": "true",
															children: /* @__PURE__ */ T.jsx("use", { href: "#icon-file" })
														}),
														"\n",
														/* @__PURE__ */ T.jsxs("span", {
															className: "tab-copy",
															children: [/* @__PURE__ */ T.jsx("span", {
																className: "tab-text",
																children: "Fichas"
															}), /* @__PURE__ */ T.jsx("span", {
																className: "tab-state",
																children: "Pendiente"
															})]
														}),
														"\n"
													]
												}),
												"\n"
											]
										})
									]
								}),
								"\n"
							]
						}),
						"\n",
						"\n",
						/* @__PURE__ */ T.jsxs("aside", {
							id: "sidebar",
							className: "sidebar glass-card",
							children: [
								"\n",
								/* @__PURE__ */ T.jsxs("div", {
									className: "sidebar-header",
									children: [
										"\n",
										/* @__PURE__ */ T.jsxs("div", { children: [
											"\n",
											/* @__PURE__ */ T.jsx("h2", {
												className: "sidebar-title",
												children: "Diseña tu sesión"
											}),
											"\n"
										] }),
										"\n",
										/* @__PURE__ */ T.jsxs("button", {
											id: "btn-close-sidebar",
											type: "button",
											className: "btn btn-ghost btn-sm",
											"aria-label": "Volver al documento",
											children: [/* @__PURE__ */ T.jsx("svg", {
												className: "ui-icon",
												"aria-hidden": "true",
												children: /* @__PURE__ */ T.jsx("use", { href: "#icon-close" })
											}), /* @__PURE__ */ T.jsx("span", { children: "Volver al documento" })]
										}),
										"\n"
									]
								}),
								"\n",
								/* @__PURE__ */ T.jsxs("div", {
									className: "sidebar-workflow",
									children: [
										"\n",
										/* @__PURE__ */ T.jsxs("form", {
											id: "session-form",
											className: "session-form",
											autoComplete: "off",
											children: [
												"\n",
												/* @__PURE__ */ T.jsx(mh, {}),
												"\n",
												"\n",
												/* @__PURE__ */ T.jsxs("div", {
													id: "tab-ai",
													className: "tab-pane active",
													role: "region",
													"aria-labelledby": "inspector-title",
													children: [
														"\n",
														/* @__PURE__ */ T.jsxs("div", {
															className: "inspector-heading planner-section-heading",
															children: [
																"\n",
																/* @__PURE__ */ T.jsx("span", {
																	id: "inspector-step",
																	className: "inspector-step",
																	children: "Paso 01 de 06"
																}),
																"\n",
																/* @__PURE__ */ T.jsx("h3", {
																	id: "inspector-title",
																	children: "Configura el copiloto"
																}),
																"\n",
																/* @__PURE__ */ T.jsx("p", {
																	id: "inspector-description",
																	children: "Elige el modelo, la plantilla y las referencias para preparar tu sesión."
																}),
																"\n",
																/* @__PURE__ */ T.jsx("p", {
																	className: "planner-scroll-help",
																	children: "Baja para continuar. El menú te lleva directo a cada sección."
																}),
																"\n"
															]
														}),
														"\n",
														"\n",
														/* @__PURE__ */ T.jsxs("div", {
															className: "form-group ai-model-card",
															children: [
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "ai-model-header",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsxs("div", { children: [
																			"\n",
																			/* @__PURE__ */ T.jsx("strong", { children: "Enrutamiento inteligente" }),
																			"\n"
																		] }),
																		"\n",
																		/* @__PURE__ */ T.jsx("span", {
																			className: "ai-model-status",
																			id: "ai-availability-status",
																			children: "Disponibilidad por verificar"
																		}),
																		"\n"
																	]
																}),
																"\n",
																/* @__PURE__ */ T.jsx("label", {
																	htmlFor: "select-ai-provider",
																	className: "form-label",
																	children: "\n                                Modo de calidad\n                            "
																}),
																"\n",
																/* @__PURE__ */ T.jsxs("select", {
																	defaultValue: "automatic",
																	id: "select-ai-provider",
																	className: "form-select",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("option", {
																			value: "automatic",
																			children: "Automático — Recomendado"
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsx("option", {
																			value: "fast",
																			disabled: !0,
																			hidden: !0,
																			children: "Rápido — Menor latencia"
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsx("option", {
																			value: "balanced",
																			disabled: !0,
																			hidden: !0,
																			children: "Equilibrado — Calidad y eficiencia"
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsx("option", {
																			value: "max_quality",
																			disabled: !0,
																			hidden: !0,
																			children: "Máxima calidad — Trabajo curricular complejo"
																		}),
																		"\n"
																	]
																}),
																"\n",
																/* @__PURE__ */ T.jsx("p", {
																	id: "ai-availability-help",
																	className: "curriculum-help",
																	children: "Automático delega la selección al gateway. Las demás opciones requieren verificar tu cuenta y el backend."
																}),
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	id: "model-capabilities-badge",
																	className: "model-capabilities-badge",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("svg", {
																			className: "ui-icon badge-icon",
																			"aria-hidden": "true",
																			children: /* @__PURE__ */ T.jsx("use", { href: "#icon-file" })
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsxs("span", {
																			className: "badge-text",
																			children: [/* @__PURE__ */ T.jsx("strong", { children: "Automático:" }), " El gateway elige la ruta más adecuada según la tarea y los archivos."]
																		}),
																		"\n"
																	]
																}),
																"\n"
															]
														}),
														"\n",
														"\n",
														/* @__PURE__ */ T.jsxs("div", {
															className: "form-card",
															children: [
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-card-title",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("svg", {
																			className: "ui-icon",
																			"aria-hidden": "true",
																			children: /* @__PURE__ */ T.jsx("use", { href: "#icon-sliders" })
																		}),
																		"\n                                Estructura de la Sesión\n                            "
																	]
																}),
																"\n",
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-group",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("label", {
																			htmlFor: "select-template",
																			className: "form-label",
																			children: "Tipo de Sesión"
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsxs("select", {
																			id: "select-template",
																			className: "form-select",
																			children: [
																				"\n",
																				/* @__PURE__ */ T.jsx("option", {
																					value: "estandar",
																					children: "Sesión estándar MINEDU"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsx("option", {
																					value: "inicial",
																					children: "Sesión de educación inicial"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsx("option", {
																					value: "laboratorio",
																					children: "Sesión de laboratorio"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsx("option", {
																					value: "refuerzo",
																					children: "Sesión de refuerzo"
																				}),
																				"\n"
																			]
																		}),
																		"\n"
																	]
																}),
																"\n",
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-group",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("label", {
																			htmlFor: "select-methodology",
																			className: "form-label",
																			children: "Metodología Didáctica"
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsxs("select", {
																			id: "select-methodology",
																			className: "form-select",
																			children: [
																				"\n",
																				/* @__PURE__ */ T.jsx("option", {
																					value: "",
																					children: "-- Por defecto del Área --"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsx("option", {
																					value: "polya",
																					children: "Método de Polya — resolución de problemas"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsx("option", {
																					value: "erca",
																					children: "Ciclo ERCA — experiencia, reflexión, conceptualización y aplicación"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsx("option", {
																					value: "project_based_learning",
																					children: "Aprendizaje Basado en Proyectos"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsx("option", {
																					value: "flipped",
																					children: "Aula invertida"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsx("option", {
																					value: "indagacion",
																					children: "Indagación científica (STEAM)"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsx("option", {
																					value: "cooperativo",
																					children: "Aprendizaje cooperativo"
																				}),
																				"\n"
																			]
																		}),
																		"\n"
																	]
																}),
																"\n"
															]
														}),
														"\n",
														"\n",
														/* @__PURE__ */ T.jsxs("div", {
															className: "form-card source-file-group",
															children: [
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-card-title",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("svg", {
																			className: "ui-icon",
																			"aria-hidden": "true",
																			children: /* @__PURE__ */ T.jsx("use", { href: "#icon-upload" })
																		}),
																		"\n                                Documento de Referencia ",
																		/* @__PURE__ */ T.jsx("span", {
																			className: "optional-label",
																			style: {
																				fontSize: "0.65rem",
																				color: "var(--text-muted)",
																				marginLeft: "auto"
																			},
																			children: "Opcional"
																		}),
																		"\n"
																	]
																}),
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	id: "source-file-dropzone",
																	className: "source-file-dropzone",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("span", {
																			className: "icon",
																			children: /* @__PURE__ */ T.jsx("svg", {
																				className: "ui-icon",
																				"aria-hidden": "true",
																				children: /* @__PURE__ */ T.jsx("use", { href: "#icon-upload" })
																			})
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsx("span", {
																			className: "text",
																			children: "Haz clic o arrastra un archivo aquí (PDF, imagen, audio o texto)"
																		}),
																		"\n"
																	]
																}),
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	id: "source-file-info",
																	className: "source-file-info hidden",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("span", {
																			className: "file-name",
																			id: "source-file-name-text"
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsx("button", {
																			type: "button",
																			id: "btn-remove-source-file",
																			className: "btn-remove-file",
																			title: "Eliminar archivo",
																			"aria-label": "Eliminar archivo",
																			children: /* @__PURE__ */ T.jsx("svg", {
																				className: "ui-icon",
																				"aria-hidden": "true",
																				children: /* @__PURE__ */ T.jsx("use", { href: "#icon-close" })
																			})
																		}),
																		"\n"
																	]
																}),
																"\n",
																/* @__PURE__ */ T.jsx("input", {
																	type: "file",
																	id: "input-source-file",
																	className: "hidden",
																	accept: ".pdf,image/*,audio/*,text/plain,.csv,.md,.json"
																}),
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	id: "source-file-guidance",
																	className: "source-file-guidance hidden",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("label", {
																			htmlFor: "input-source-instruction",
																			className: "form-label",
																			children: "\n                                    ¿Qué parte debe usar la IA?\n                                "
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsx("textarea", {
																			id: "input-source-instruction",
																			className: "form-textarea",
																			rows: 3,
																			maxLength: 600,
																			placeholder: "Ej.: Toma como situación central la primera situación problemática de la página 2. No uses los otros ejemplos."
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsx("p", {
																			className: "source-file-guidance-help",
																			children: "\n                                    Indica una página, un rango (págs. 3–5) o describe la situación. Si lo dejas vacío, la IA revisará todo el archivo.\n                                "
																		}),
																		"\n"
																	]
																}),
																"\n"
															]
														}),
														"\n",
														"\n",
														/* @__PURE__ */ T.jsxs("div", {
															style: { marginTop: "0.5rem" },
															children: [
																"\n",
																/* @__PURE__ */ T.jsxs("button", {
																	type: "button",
																	id: "btn-pedagogy-brief",
																	className: "pb-trigger-btn btn btn-ghost",
																	title: "Afinar el enfoque pedagógico con la IA antes de generar",
																	style: {
																		width: "100%",
																		padding: "10px 16px"
																	},
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("svg", {
																			className: "ui-icon",
																			"aria-hidden": "true",
																			children: /* @__PURE__ */ T.jsx("use", { href: "#icon-sparkles" })
																		}),
																		" Afinar enfoque pedagógico con IA\n                            "
																	]
																}),
																"\n"
															]
														}),
														"\n"
													]
												}),
												"\n",
												"\n",
												/* @__PURE__ */ T.jsxs("div", {
													id: "tab-general",
													className: "tab-pane",
													role: "region",
													"aria-labelledby": "planner-title-general",
													children: [
														"\n",
														/* @__PURE__ */ T.jsxs("header", {
															className: "planner-section-heading",
															children: [
																/* @__PURE__ */ T.jsx("span", {
																	className: "planner-section-step",
																	children: "Paso 02 de 06"
																}),
																/* @__PURE__ */ T.jsx("h3", {
																	id: "planner-title-general",
																	children: "Completa los datos"
																}),
																/* @__PURE__ */ T.jsx("p", { children: "Define la institución, el grado, el área y la identidad de tu sesión." })
															]
														}),
														"\n",
														"\n",
														/* @__PURE__ */ T.jsxs("div", {
															className: "form-card",
															children: [
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-card-title",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("svg", {
																			className: "ui-icon",
																			"aria-hidden": "true",
																			children: /* @__PURE__ */ T.jsx("use", { href: "#icon-building" })
																		}),
																		"\n                                Institución y Jurisdicción\n                            "
																	]
																}),
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-group",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("label", {
																			htmlFor: "input-institucion",
																			className: "form-label",
																			children: "Institución Educativa"
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsx("input", {
																			type: "text",
																			id: "input-institucion",
																			className: "form-input",
																			placeholder: "I.E. N° 000 — Nombre"
																		}),
																		"\n"
																	]
																}),
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-row",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsxs("div", {
																			className: "form-group",
																			children: [
																				"\n",
																				/* @__PURE__ */ T.jsx("label", {
																					htmlFor: "input-dre",
																					className: "form-label",
																					children: "DRE"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsx("input", {
																					type: "text",
																					id: "input-dre",
																					className: "form-input",
																					placeholder: "DRE Ucayali"
																				}),
																				"\n"
																			]
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsxs("div", {
																			className: "form-group",
																			children: [
																				"\n",
																				/* @__PURE__ */ T.jsx("label", {
																					htmlFor: "input-ugel",
																					className: "form-label",
																					children: "UGEL"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsx("input", {
																					type: "text",
																					id: "input-ugel",
																					className: "form-input",
																					placeholder: "UGEL Padre Abad"
																				}),
																				"\n"
																			]
																		}),
																		"\n"
																	]
																}),
																"\n"
															]
														}),
														"\n",
														"\n",
														/* @__PURE__ */ T.jsxs("div", {
															className: "form-card",
															children: [
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-card-title",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("svg", {
																			className: "ui-icon",
																			"aria-hidden": "true",
																			children: /* @__PURE__ */ T.jsx("use", { href: "#icon-user" })
																		}),
																		"\n                                Equipo Docente\n                            "
																	]
																}),
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-row",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsxs("div", {
																			className: "form-group",
																			children: [
																				"\n",
																				/* @__PURE__ */ T.jsx("label", {
																					htmlFor: "input-docente",
																					className: "form-label",
																					children: "Docente"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsx("input", {
																					type: "text",
																					id: "input-docente",
																					className: "form-input",
																					placeholder: "Nombre completo"
																				}),
																				"\n"
																			]
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsxs("div", {
																			className: "form-group",
																			children: [
																				"\n",
																				/* @__PURE__ */ T.jsx("label", {
																					htmlFor: "input-director",
																					className: "form-label",
																					children: "Director(a)"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsx("input", {
																					type: "text",
																					id: "input-director",
																					className: "form-input",
																					placeholder: "Nombre del director"
																				}),
																				"\n"
																			]
																		}),
																		"\n"
																	]
																}),
																"\n"
															]
														}),
														"\n",
														"\n",
														/* @__PURE__ */ T.jsxs("div", {
															className: "form-card",
															children: [
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-card-title",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("svg", {
																			className: "ui-icon",
																			"aria-hidden": "true",
																			children: /* @__PURE__ */ T.jsx("use", { href: "#icon-sliders" })
																		}),
																		"\n                                Programación de Aula\n                            "
																	]
																}),
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-row",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsxs("div", {
																			className: "form-group",
																			children: [
																				"\n",
																				/* @__PURE__ */ T.jsx("label", {
																					htmlFor: "input-fecha",
																					className: "form-label",
																					children: "Fecha"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsx("input", {
																					type: "date",
																					id: "input-fecha",
																					className: "form-input"
																				}),
																				"\n"
																			]
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsxs("div", {
																			className: "form-group",
																			children: [
																				"\n",
																				/* @__PURE__ */ T.jsx("label", {
																					htmlFor: "input-nivel",
																					className: "form-label",
																					children: "Nivel"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsxs("select", {
																					id: "input-nivel",
																					className: "form-select",
																					children: [
																						"\n",
																						/* @__PURE__ */ T.jsx("option", {
																							value: "SECUNDARIA",
																							children: "Secundaria"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsx("option", {
																							value: "PRIMARIA",
																							children: "Primaria"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsx("option", {
																							value: "INICIAL",
																							children: "Inicial"
																						}),
																						"\n"
																					]
																				}),
																				"\n"
																			]
																		}),
																		"\n"
																	]
																}),
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-row",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsxs("div", {
																			className: "form-group",
																			children: [
																				"\n",
																				/* @__PURE__ */ T.jsx("label", {
																					htmlFor: "input-grado",
																					className: "form-label",
																					children: "Grado"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsxs("select", {
																					id: "input-grado",
																					className: "form-select",
																					children: [
																						"\n",
																						/* @__PURE__ */ T.jsx("option", {
																							value: "",
																							children: "Seleccionar"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsx("option", {
																							value: "3 años",
																							children: "3 años (Inicial)"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsx("option", {
																							value: "4 años",
																							children: "4 años (Inicial)"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsx("option", {
																							value: "5 años",
																							children: "5 años (Inicial)"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsx("option", {
																							value: "1°",
																							children: "1° Grado"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsx("option", {
																							value: "2°",
																							children: "2° Grado"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsx("option", {
																							value: "3°",
																							children: "3° Grado"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsx("option", {
																							value: "4°",
																							children: "4° Grado"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsx("option", {
																							value: "5°",
																							children: "5° Grado"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsx("option", {
																							value: "6°",
																							children: "6° Grado"
																						}),
																						"\n"
																					]
																				}),
																				"\n"
																			]
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsxs("div", {
																			className: "form-group",
																			children: [
																				"\n",
																				/* @__PURE__ */ T.jsx("label", {
																					htmlFor: "input-seccion",
																					className: "form-label",
																					children: "Sección"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsx("input", {
																					type: "text",
																					id: "input-seccion",
																					className: "form-input",
																					placeholder: "A, B, C..."
																				}),
																				"\n"
																			]
																		}),
																		"\n"
																	]
																}),
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-row",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsxs("div", {
																			className: "form-group",
																			children: [
																				"\n",
																				/* @__PURE__ */ T.jsx("label", {
																					htmlFor: "input-numero-sesion",
																					className: "form-label",
																					children: "N° de Sesión"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsx("input", {
																					type: "text",
																					id: "input-numero-sesion",
																					className: "form-input",
																					placeholder: "03"
																				}),
																				"\n"
																			]
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsxs("div", {
																			className: "form-group",
																			children: [
																				"\n",
																				/* @__PURE__ */ T.jsx("label", {
																					htmlFor: "input-duracion",
																					className: "form-label",
																					children: "Duración"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsx("input", {
																					type: "text",
																					id: "input-duracion",
																					className: "form-input",
																					placeholder: "90 min"
																				}),
																				"\n"
																			]
																		}),
																		"\n"
																	]
																}),
																"\n"
															]
														}),
														"\n",
														"\n",
														/* @__PURE__ */ T.jsxs("div", {
															className: "form-card",
															children: [
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-card-title",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("svg", {
																			className: "ui-icon",
																			"aria-hidden": "true",
																			children: /* @__PURE__ */ T.jsx("use", { href: "#icon-file" })
																		}),
																		"\n                                Identidad y Temario\n                            "
																	]
																}),
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-group",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("label", {
																			htmlFor: "input-area",
																			className: "form-label",
																			children: "Área Curricular"
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsxs("select", {
																			id: "input-area",
																			className: "form-select",
																			children: [
																				"\n",
																				/* @__PURE__ */ T.jsx("option", {
																					value: "",
																					children: "Seleccionar"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsx("option", {
																					value: "Comunicación",
																					children: "Comunicación"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsx("option", {
																					value: "Matemática",
																					children: "Matemática"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsx("option", {
																					value: "Ciencia y Tecnología",
																					children: "Ciencia y Tecnología"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsx("option", {
																					value: "Personal Social",
																					children: "Personal Social"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsx("option", {
																					value: "Arte y Cultura",
																					children: "Arte y Cultura"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsx("option", {
																					value: "Educación Física",
																					children: "Educación Física"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsx("option", {
																					value: "Educación Religiosa",
																					children: "Educación Religiosa"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsx("option", {
																					value: "Inglés",
																					children: "Inglés"
																				}),
																				"\n"
																			]
																		}),
																		"\n"
																	]
																}),
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-group",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("label", {
																			htmlFor: "input-unidad",
																			className: "form-label",
																			children: "Unidad Didáctica"
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsx("input", {
																			type: "text",
																			id: "input-unidad",
																			className: "form-input",
																			placeholder: "Unidad N° — Título"
																		}),
																		"\n"
																	]
																}),
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-group",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("label", {
																			htmlFor: "input-titulo",
																			className: "form-label",
																			children: "Título de la Sesión"
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsx("input", {
																			type: "text",
																			id: "input-titulo",
																			className: "form-input",
																			placeholder: "Título descriptivo de la sesión"
																		}),
																		"\n"
																	]
																}),
																"\n"
															]
														}),
														"\n",
														"\n",
														/* @__PURE__ */ T.jsxs("div", {
															style: {
																display: "flex",
																gap: "8px",
																marginTop: "1rem"
															},
															children: [
																"\n",
																/* @__PURE__ */ T.jsxs("button", {
																	type: "button",
																	id: "btn-save-defaults",
																	className: "btn btn-ghost btn-sm",
																	title: "Guardar predeterminados en la nube",
																	style: {
																		flex: "1",
																		fontSize: "0.76rem",
																		padding: "8px"
																	},
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("svg", {
																			className: "ui-icon",
																			"aria-hidden": "true",
																			children: /* @__PURE__ */ T.jsx("use", { href: "#icon-save" })
																		}),
																		" Predeterminados\n                            "
																	]
																}),
																"\n",
																"\n"
															]
														}),
														"\n"
													]
												}),
												"\n",
												"\n",
												/* @__PURE__ */ T.jsxs("div", {
													id: "tab-propositos",
													className: "tab-pane",
													role: "region",
													"aria-labelledby": "planner-title-propositos",
													children: [
														"\n",
														/* @__PURE__ */ T.jsxs("header", {
															className: "planner-section-heading",
															children: [
																/* @__PURE__ */ T.jsx("span", {
																	className: "planner-section-step",
																	children: "Paso 03 de 06"
																}),
																/* @__PURE__ */ T.jsx("h3", {
																	id: "planner-title-propositos",
																	children: "Elige los aprendizajes"
																}),
																/* @__PURE__ */ T.jsx("p", { children: "Marca competencias y capacidades. Después, precisa los desempeños y enfoques que trabajarás." })
															]
														}),
														"\n",
														"\n",
														/* @__PURE__ */ T.jsxs("div", {
															className: "form-card",
															children: [
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-card-title",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("svg", {
																			className: "ui-icon",
																			"aria-hidden": "true",
																			children: /* @__PURE__ */ T.jsx("use", { href: "#icon-target" })
																		}),
																		"\n                                Competencias y Capacidades\n                            "
																	]
																}),
																"\n",
																/* @__PURE__ */ T.jsx("div", {
																	id: "curriculum-picker",
																	className: "curriculum-picker",
																	"aria-label": "Seleccionar competencias y capacidades"
																}),
																"\n",
																/* @__PURE__ */ T.jsxs("details", {
																	id: "curriculum-manual",
																	className: "form-disclosure",
																	open: !0,
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("summary", { children: "Editar aprendizajes manualmente" }),
																		"\n",
																		/* @__PURE__ */ T.jsxs("div", {
																			className: "form-disclosure-content",
																			children: [
																				"\n",
																				/* @__PURE__ */ T.jsxs("div", {
																					className: "form-group",
																					children: [
																						"\n",
																						/* @__PURE__ */ T.jsx("label", {
																							htmlFor: "input-competencia",
																							className: "form-label",
																							children: "Competencia Curricular"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsx("select", {
																							id: "select-cneb-competencia",
																							className: "form-select hidden"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsx("textarea", {
																							id: "input-competencia",
																							className: "form-textarea",
																							rows: 2,
																							placeholder: "Competencia curricular..."
																						}),
																						"\n"
																					]
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsxs("div", {
																					className: "form-group",
																					children: [
																						"\n",
																						/* @__PURE__ */ T.jsx("label", {
																							htmlFor: "input-capacidad",
																							className: "form-label",
																							children: "Capacidad a Desarrollar"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsx("select", {
																							id: "select-cneb-capacidad",
																							className: "form-select hidden"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsx("textarea", {
																							id: "input-capacidad",
																							className: "form-textarea",
																							rows: 2,
																							placeholder: "Capacidades a desarrollar..."
																						}),
																						"\n"
																					]
																				}),
																				"\n"
																			]
																		}),
																		"\n"
																	]
																}),
																"\n"
															]
														}),
														"\n",
														"\n",
														/* @__PURE__ */ T.jsxs("div", {
															className: "form-card",
															children: [
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-card-title",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("svg", {
																			className: "ui-icon",
																			"aria-hidden": "true",
																			children: /* @__PURE__ */ T.jsx("use", { href: "#icon-check" })
																		}),
																		"\n                                Desempeños Esperados\n                            "
																	]
																}),
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-group",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("label", {
																			htmlFor: "input-desempeno",
																			className: "form-label",
																			children: "Desempeño de la sesión (por verificar)"
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsx("textarea", {
																			id: "input-desempeno",
																			className: "form-textarea",
																			rows: 3,
																			placeholder: "Desempeños esperados..."
																		}),
																		"\n"
																	]
																}),
																"\n"
															]
														}),
														"\n",
														"\n",
														/* @__PURE__ */ T.jsxs("div", {
															className: "form-card",
															children: [
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-card-title",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("svg", {
																			className: "ui-icon",
																			"aria-hidden": "true",
																			children: /* @__PURE__ */ T.jsx("use", { href: "#icon-sparkles" })
																		}),
																		"\n                                Enfoques Transversales CNEB\n                            "
																	]
																}),
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-group",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("label", {
																			htmlFor: "input-enfoque",
																			className: "form-label",
																			children: "Enfoque Transversal 1"
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsx("select", {
																			id: "select-cneb-enfoque",
																			className: "form-select"
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsx("input", {
																			type: "text",
																			id: "input-enfoque",
																			className: "form-input",
																			placeholder: "Ej: Enfoque de derechos"
																		}),
																		"\n"
																	]
																}),
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-group",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("label", {
																			htmlFor: "input-enfoque2",
																			className: "form-label",
																			children: "Enfoque Transversal 2"
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsx("select", {
																			id: "select-cneb-enfoque2",
																			className: "form-select"
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsx("input", {
																			type: "text",
																			id: "input-enfoque2",
																			className: "form-input",
																			placeholder: "Ej: Enfoque ambiental"
																		}),
																		"\n"
																	]
																}),
																"\n"
															]
														}),
														"\n",
														/* @__PURE__ */ T.jsxs("section", {
															id: "session-proposals",
															className: "quick-suggestions",
															"aria-labelledby": "session-proposals-title",
															children: [
																"\n",
																/* @__PURE__ */ T.jsx("h4", {
																	id: "session-proposals-title",
																	children: "Propuestas para tu sesión"
																}),
																"\n",
																/* @__PURE__ */ T.jsx("p", { children: "Actividades, criterios y evidencias son propuestas editables del docente o de la IA; no son textos curriculares oficiales. La IA las completará al generar." }),
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-group",
																	children: [/* @__PURE__ */ T.jsx("label", {
																		className: "form-label",
																		htmlFor: "input-session-activities",
																		children: "Actividades sugeridas"
																	}), /* @__PURE__ */ T.jsx("textarea", {
																		id: "input-session-activities",
																		className: "form-textarea",
																		rows: 3,
																		maxLength: 2e3,
																		placeholder: "Propón una actividad o revisa la propuesta después de generar."
																	})]
																}),
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-group",
																	children: [/* @__PURE__ */ T.jsx("label", {
																		className: "form-label",
																		htmlFor: "input-session-criteria",
																		children: "Criterios de evaluación sugeridos (uno por línea)"
																	}), /* @__PURE__ */ T.jsx("textarea", {
																		id: "input-session-criteria",
																		className: "form-textarea",
																		rows: 3,
																		maxLength: 2e3
																	})]
																}),
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-group",
																	children: [/* @__PURE__ */ T.jsx("label", {
																		className: "form-label",
																		htmlFor: "input-session-evidence",
																		children: "Evidencia sugerida"
																	}), /* @__PURE__ */ T.jsx("textarea", {
																		id: "input-session-evidence",
																		className: "form-textarea",
																		rows: 2,
																		maxLength: 2e3
																	})]
																}),
																"\n"
															]
														}),
														"\n"
													]
												}),
												" ",
												"\n",
												"\n",
												/* @__PURE__ */ T.jsxs("div", {
													id: "tab-design",
													className: "tab-pane",
													role: "region",
													"aria-labelledby": "planner-title-design",
													children: [
														"\n",
														/* @__PURE__ */ T.jsxs("header", {
															className: "planner-section-heading",
															children: [
																/* @__PURE__ */ T.jsx("span", {
																	className: "planner-section-step",
																	children: "Paso 04 de 06"
																}),
																/* @__PURE__ */ T.jsx("h3", {
																	id: "planner-title-design",
																	children: "Diseño A4"
																}),
																/* @__PURE__ */ T.jsx("p", { children: "Ajusta cómo se verá tu documento en el editor y al exportarlo." })
															]
														}),
														"\n",
														"\n",
														/* @__PURE__ */ T.jsxs("div", {
															id: "design-a4-fields",
															children: [
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-card",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsxs("div", {
																			className: "form-card-title",
																			children: [
																				"\n",
																				/* @__PURE__ */ T.jsx("svg", {
																					className: "ui-icon",
																					"aria-hidden": "true",
																					children: /* @__PURE__ */ T.jsx("use", { href: "#icon-sliders" })
																				}),
																				"\n                                Presentación del Documento\n                            "
																			]
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsxs("div", {
																			className: "form-group",
																			children: [
																				"\n",
																				/* @__PURE__ */ T.jsx("label", {
																					className: "form-label",
																					htmlFor: "select-design-preset",
																					children: "Estilo de la hoja"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsxs("select", {
																					defaultValue: "minedu",
																					id: "select-design-preset",
																					className: "form-select",
																					children: [
																						"\n",
																						/* @__PURE__ */ T.jsx("option", {
																							value: "minedu",
																							children: "MINEDU oficial"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsx("option", {
																							value: "institucional",
																							children: "Institucional azul"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsx("option", {
																							value: "moderno",
																							children: "Moderno verde"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsx("option", {
																							value: "clasico",
																							children: "Clásico editorial"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsx("option", {
																							value: "accesible",
																							children: "Accesible alto contraste"
																						}),
																						"\n"
																					]
																				}),
																				"\n"
																			]
																		}),
																		"\n"
																	]
																}),
																"\n",
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-card",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsxs("div", {
																			className: "form-card-title",
																			children: [
																				"\n",
																				/* @__PURE__ */ T.jsx("svg", {
																					className: "ui-icon",
																					"aria-hidden": "true",
																					children: /* @__PURE__ */ T.jsx("use", { href: "#icon-image" })
																				}),
																				"\n                                Logos del Encabezado\n                            "
																			]
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsxs("div", {
																			style: {
																				display: "flex",
																				gap: "8px",
																				marginBottom: "10px"
																			},
																			children: [
																				"\n",
																				/* @__PURE__ */ T.jsx("input", {
																					type: "file",
																					id: "input-upload-logo",
																					accept: "image/png,image/jpeg,image/webp",
																					className: "hidden"
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsxs("button", {
																					type: "button",
																					id: "btn-trigger-upload-logo",
																					className: "btn btn-ghost btn-sm",
																					style: {
																						flex: "1",
																						fontSize: "0.74rem",
																						padding: "6px"
																					},
																					children: [
																						"\n",
																						/* @__PURE__ */ T.jsx("svg", {
																							className: "ui-icon",
																							"aria-hidden": "true",
																							children: /* @__PURE__ */ T.jsx("use", { href: "#icon-upload" })
																						}),
																						" Subir logo\n                                "
																					]
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsxs("button", {
																					type: "button",
																					id: "btn-refresh-logos",
																					className: "btn btn-ghost btn-icon",
																					style: {
																						minWidth: "34px",
																						minHeight: "34px",
																						fontSize: "0.8rem",
																						padding: "2px"
																					},
																					title: "Actualizar lista",
																					"aria-label": "Actualizar galería de logos",
																					children: [
																						"\n",
																						/* @__PURE__ */ T.jsx("svg", {
																							className: "ui-icon",
																							"aria-hidden": "true",
																							children: /* @__PURE__ */ T.jsx("use", { href: "#icon-refresh" })
																						}),
																						"\n"
																					]
																				}),
																				"\n"
																			]
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsxs("div", {
																			id: "logos-container",
																			style: {
																				display: "grid",
																				gridTemplateColumns: "repeat(4, 1fr)",
																				gap: "6px",
																				maxHeight: "120px",
																				overflowY: "auto",
																				padding: "6px",
																				background: "var(--color-card-surface)",
																				borderRadius: "8px",
																				border: "1px solid var(--border)"
																			},
																			children: [
																				"\n",
																				/* @__PURE__ */ T.jsx("span", {
																					style: {
																						gridColumn: "span 4",
																						fontSize: "0.7rem",
																						textAlign: "center",
																						color: "var(--text-muted)",
																						padding: "4px"
																					},
																					children: "Inicia\n                                    sesión para ver logos"
																				}),
																				"\n"
																			]
																		}),
																		"\n"
																	]
																}),
																"\n",
																"\n",
																/* @__PURE__ */ T.jsxs("details", {
																	className: "form-disclosure",
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("summary", { children: "Ajustes avanzados" }),
																		"\n",
																		/* @__PURE__ */ T.jsxs("div", {
																			className: "form-disclosure-content",
																			children: [
																				"\n",
																				"\n",
																				/* @__PURE__ */ T.jsxs("div", {
																					className: "form-group",
																					children: [
																						"\n",
																						/* @__PURE__ */ T.jsx("label", {
																							className: "form-label",
																							htmlFor: "input-design-theme-color",
																							children: "Color de Bordes y Recuadros"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsxs("div", {
																							style: {
																								display: "flex",
																								gap: "8px",
																								alignItems: "center"
																							},
																							children: [
																								"\n",
																								/* @__PURE__ */ T.jsx("input", {
																									type: "color",
																									id: "input-design-theme-color",
																									className: "form-input",
																									style: {
																										padding: "2px",
																										width: "45px",
																										height: "35px",
																										borderRadius: "6px",
																										cursor: "pointer",
																										background: "transparent",
																										border: "1px solid var(--border)"
																									},
																									defaultValue: "#000000"
																								}),
																								"\n",
																								/* @__PURE__ */ T.jsx("input", {
																									type: "text",
																									id: "input-design-theme-color-hex",
																									className: "form-input",
																									placeholder: "#000000",
																									"aria-label": "Código hexadecimal del color de bordes",
																									style: {
																										flex: "1",
																										fontFamily: "monospace"
																									},
																									defaultValue: "#000000"
																								}),
																								"\n"
																							]
																						}),
																						"\n"
																					]
																				}),
																				"\n",
																				/* @__PURE__ */ T.jsxs("div", {
																					className: "form-group",
																					children: [
																						"\n",
																						/* @__PURE__ */ T.jsx("label", {
																							className: "form-label",
																							htmlFor: "input-design-accent-color",
																							children: "Color de títulos y acentos"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsx("input", {
																							type: "color",
																							id: "input-design-accent-color",
																							className: "form-input",
																							defaultValue: "#C0392B",
																							style: {
																								padding: "2px",
																								width: "100%",
																								height: "35px",
																								cursor: "pointer",
																								background: "transparent",
																								border: "1px solid var(--border)"
																							}
																						}),
																						"\n"
																					]
																				}),
																				"\n",
																				"\n",
																				/* @__PURE__ */ T.jsxs("div", {
																					className: "form-group",
																					children: [
																						"\n",
																						/* @__PURE__ */ T.jsx("label", {
																							className: "form-label",
																							htmlFor: "select-design-font-family",
																							children: "Tipo de Letra (Fuente)"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsxs("select", {
																							defaultValue: "Arial, sans-serif",
																							id: "select-design-font-family",
																							className: "form-select",
																							children: [
																								"\n",
																								/* @__PURE__ */ T.jsx("option", {
																									value: "Arial, sans-serif",
																									children: "Arial (Sans-serif estándar)"
																								}),
																								"\n",
																								/* @__PURE__ */ T.jsx("option", {
																									value: "Calibri, Arial, sans-serif",
																									children: "Calibri (Word moderna)"
																								}),
																								"\n",
																								/* @__PURE__ */ T.jsx("option", {
																									value: "'Times New Roman', serif",
																									children: "Times New Roman (Serif clásica)"
																								}),
																								"\n",
																								/* @__PURE__ */ T.jsx("option", {
																									value: "Georgia, serif",
																									children: "Georgia (Serif de pantalla)"
																								}),
																								"\n",
																								/* @__PURE__ */ T.jsx("option", {
																									value: "'Courier New', monospace",
																									children: "Courier New (Monospaced)"
																								}),
																								"\n",
																								/* @__PURE__ */ T.jsx("option", {
																									value: "'Space Grotesk', sans-serif",
																									children: "Space Grotesk (Moderna)"
																								}),
																								"\n"
																							]
																						}),
																						"\n"
																					]
																				}),
																				"\n",
																				"\n",
																				/* @__PURE__ */ T.jsxs("div", {
																					className: "form-group",
																					children: [
																						"\n",
																						/* @__PURE__ */ T.jsx("label", {
																							className: "form-label",
																							htmlFor: "select-design-font-size",
																							children: "Tamaño de Letra"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsxs("select", {
																							defaultValue: "10pt",
																							id: "select-design-font-size",
																							className: "form-select",
																							children: [
																								"\n",
																								/* @__PURE__ */ T.jsx("option", {
																									value: "8pt",
																									children: "Pequeño (8pt)"
																								}),
																								"\n",
																								/* @__PURE__ */ T.jsx("option", {
																									value: "9pt",
																									children: "Estándar MINEDU (9pt)"
																								}),
																								"\n",
																								/* @__PURE__ */ T.jsx("option", {
																									value: "10pt",
																									children: "Normal (10pt)"
																								}),
																								"\n",
																								/* @__PURE__ */ T.jsx("option", {
																									value: "11pt",
																									children: "Grande (11pt)"
																								}),
																								"\n",
																								/* @__PURE__ */ T.jsx("option", {
																									value: "12pt",
																									children: "Muy Grande (12pt)"
																								}),
																								"\n"
																							]
																						}),
																						"\n"
																					]
																				}),
																				"\n",
																				"\n",
																				/* @__PURE__ */ T.jsxs("div", {
																					className: "form-group",
																					children: [
																						"\n",
																						/* @__PURE__ */ T.jsx("label", {
																							className: "form-label",
																							htmlFor: "select-design-padding",
																							children: "Espaciado de celdas"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsxs("select", {
																							defaultValue: "4px 6px",
																							id: "select-design-padding",
																							className: "form-select",
																							children: [
																								"\n",
																								/* @__PURE__ */ T.jsx("option", {
																									value: "2px 4px",
																									children: "Compacto (2px)"
																								}),
																								"\n",
																								/* @__PURE__ */ T.jsx("option", {
																									value: "4px 6px",
																									children: "Estándar (4px)"
																								}),
																								"\n",
																								/* @__PURE__ */ T.jsx("option", {
																									value: "6px 8px",
																									children: "Amplio (6px)"
																								}),
																								"\n",
																								/* @__PURE__ */ T.jsx("option", {
																									value: "8px 10px",
																									children: "Espacioso (8px)"
																								}),
																								"\n"
																							]
																						}),
																						"\n"
																					]
																				}),
																				"\n",
																				"\n",
																				/* @__PURE__ */ T.jsxs("div", {
																					className: "form-group",
																					children: [
																						"\n",
																						/* @__PURE__ */ T.jsx("label", {
																							className: "form-label",
																							htmlFor: "select-design-line-height",
																							children: "Interlineado (Line Height)"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsxs("select", {
																							defaultValue: "1.4",
																							id: "select-design-line-height",
																							className: "form-select",
																							children: [
																								"\n",
																								/* @__PURE__ */ T.jsx("option", {
																									value: "1.2",
																									children: "Compacto (1.2)"
																								}),
																								"\n",
																								/* @__PURE__ */ T.jsx("option", {
																									value: "1.3",
																									children: "Sutil (1.3)"
																								}),
																								"\n",
																								/* @__PURE__ */ T.jsx("option", {
																									value: "1.4",
																									children: "Estándar (1.4)"
																								}),
																								"\n",
																								/* @__PURE__ */ T.jsx("option", {
																									value: "1.5",
																									children: "Amplio (1.5)"
																								}),
																								"\n"
																							]
																						}),
																						"\n"
																					]
																				}),
																				"\n",
																				"\n",
																				/* @__PURE__ */ T.jsxs("div", {
																					className: "form-group",
																					children: [
																						"\n",
																						/* @__PURE__ */ T.jsx("label", {
																							className: "form-label",
																							htmlFor: "select-design-header-bg",
																							children: "Estilo de Cabeceras de Momentos"
																						}),
																						"\n",
																						/* @__PURE__ */ T.jsx("input", {
																							type: "color",
																							id: "select-design-header-bg",
																							className: "form-input",
																							defaultValue: "#BDD6EE",
																							style: {
																								padding: "2px",
																								width: "100%",
																								height: "35px",
																								cursor: "pointer",
																								background: "transparent",
																								border: "1px solid var(--border)"
																							}
																						}),
																						"\n"
																					]
																				}),
																				"\n"
																			]
																		}),
																		"\n"
																	]
																}),
																"\n"
															]
														})
													]
												}),
												"\n",
												"\n",
												/* @__PURE__ */ T.jsxs("div", {
													id: "tab-alumnos",
													className: "tab-pane",
													role: "region",
													"aria-labelledby": "planner-title-alumnos",
													children: [
														"\n",
														/* @__PURE__ */ T.jsxs("header", {
															className: "planner-section-heading",
															children: [
																/* @__PURE__ */ T.jsx("span", {
																	className: "planner-section-step",
																	children: "Paso 05 de 06"
																}),
																/* @__PURE__ */ T.jsx("h3", {
																	id: "planner-title-alumnos",
																	children: "Añade a tus estudiantes"
																}),
																/* @__PURE__ */ T.jsx("p", { children: "Prepara la lista de cotejo para tu grado y sección." })
															]
														}),
														"\n",
														/* @__PURE__ */ T.jsxs("div", {
															className: "form-card",
															children: [
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-card-title",
																	style: { justifyContent: "space-between" },
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsxs("div", {
																			style: {
																				display: "flex",
																				alignItems: "center",
																				gap: "8px"
																			},
																			children: [
																				"\n",
																				/* @__PURE__ */ T.jsx("svg", {
																					className: "ui-icon",
																					"aria-hidden": "true",
																					children: /* @__PURE__ */ T.jsx("use", { href: "#icon-users" })
																				}),
																				"\n                                    Registro de Estudiantes\n                                "
																			]
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsx("button", {
																			type: "button",
																			id: "btn-save-alumnos",
																			className: "btn btn-primary btn-sm",
																			style: {
																				fontSize: "0.72rem",
																				padding: "4px 12px",
																				cursor: "pointer"
																			},
																			children: "Guardar Alumnos"
																		}),
																		"\n"
																	]
																}),
																"\n",
																/* @__PURE__ */ T.jsx("p", {
																	style: {
																		fontSize: "0.74rem",
																		color: "var(--text-muted)",
																		marginBottom: "12px",
																		lineHeight: "1.4"
																	},
																	children: "\n                                Registra la lista de alumnos para autocompletar la Lista de Cotejo de tu sesión.\n                            "
																}),
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	className: "form-group",
																	style: { marginBottom: "0" },
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsx("textarea", {
																			id: "textarea-alumnos",
																			className: "form-textarea student-list-input",
																			placeholder: "Pega los nombres aquí, uno por línea. Ejemplo:\\nACOSTA MURGA, CLIFEER AMELEX\\nAGUILAR JAVIER, FARID OMAR"
																		}),
																		"\n"
																	]
																}),
																"\n"
															]
														}),
														"\n"
													]
												}),
												"\n",
												"\n",
												/* @__PURE__ */ T.jsxs("div", {
													id: "tab-fichas",
													className: "tab-pane",
													role: "region",
													"aria-labelledby": "planner-title-fichas",
													children: [
														"\n",
														/* @__PURE__ */ T.jsxs("header", {
															className: "planner-section-heading",
															children: [
																/* @__PURE__ */ T.jsx("span", {
																	className: "planner-section-step",
																	children: "Paso 06 de 06"
																}),
																/* @__PURE__ */ T.jsx("h3", {
																	id: "planner-title-fichas",
																	children: "Prepara tus fichas"
																}),
																/* @__PURE__ */ T.jsx("p", { children: "Una vez generada tu sesión, prepara el material de aplicación que acompañará a tus estudiantes." })
															]
														}),
														"\n",
														"\n",
														/* @__PURE__ */ T.jsxs("div", {
															id: "apartado-fichas",
															className: "form-card ficha-prompt-apartado",
															children: [
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	style: {
																		display: "flex",
																		alignItems: "center",
																		justifyContent: "space-between",
																		marginBottom: "8px"
																	},
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsxs("label", {
																			htmlFor: "input-ficha-prompt",
																			className: "form-card-title",
																			style: {
																				margin: "0",
																				fontSize: "0.82rem"
																			},
																			children: [
																				"\n",
																				/* @__PURE__ */ T.jsx("svg", {
																					className: "ui-icon",
																					"aria-hidden": "true",
																					children: /* @__PURE__ */ T.jsx("use", { href: "#icon-sparkles" })
																				}),
																				"\n                                    Ficha Didáctica (Prompt IA)\n                                "
																			]
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsxs("button", {
																			type: "button",
																			id: "btn-copy-ficha-prompt",
																			className: "btn btn-ghost btn-sm",
																			style: {
																				fontSize: "0.72rem",
																				padding: "4px 10px"
																			},
																			title: "Copiar prompt de ficha",
																			children: [
																				"\n",
																				/* @__PURE__ */ T.jsx("svg", {
																					className: "ui-icon",
																					"aria-hidden": "true",
																					children: /* @__PURE__ */ T.jsx("use", { href: "#icon-copy" })
																				}),
																				" Copiar\n                                "
																			]
																		}),
																		"\n"
																	]
																}),
																"\n",
																/* @__PURE__ */ T.jsx("p", {
																	style: {
																		fontSize: "0.74rem",
																		color: "var(--text-muted)",
																		marginBottom: "12px",
																		lineHeight: "1.4"
																	},
																	children: "\n                                Genera un prompt optimizado para ChatGPT Images o Midjourney para crear fichas listas para imprimir:\n                            "
																}),
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	style: {
																		display: "grid",
																		gridTemplateColumns: "1fr 1fr",
																		gap: "8px",
																		marginBottom: "10px"
																	},
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsxs("div", { children: [
																			"\n",
																			/* @__PURE__ */ T.jsx("label", {
																				htmlFor: "select-ficha-nivel",
																				className: "form-label",
																				style: {
																					fontSize: "0.72rem",
																					marginBottom: "4px"
																				},
																				children: "Dificultad"
																			}),
																			"\n",
																			/* @__PURE__ */ T.jsxs("select", {
																				defaultValue: "avanzado",
																				id: "select-ficha-nivel",
																				className: "form-select",
																				style: {
																					fontSize: "0.75rem",
																					padding: "6px 8px"
																				},
																				children: [
																					"\n",
																					/* @__PURE__ */ T.jsx("option", {
																						value: "inicio",
																						children: "Nivel Inicio (Andamiaje)"
																					}),
																					"\n",
																					/* @__PURE__ */ T.jsx("option", {
																						value: "avanzado",
																						children: "Nivel Avanzado (Estándar)"
																					}),
																					"\n",
																					/* @__PURE__ */ T.jsx("option", {
																						value: "experto",
																						children: "Nivel Experto (Desafío)"
																					}),
																					"\n"
																				]
																			}),
																			"\n"
																		] }),
																		"\n",
																		/* @__PURE__ */ T.jsxs("div", { children: [
																			"\n",
																			/* @__PURE__ */ T.jsx("label", {
																				htmlFor: "select-ficha-variante",
																				className: "form-label",
																				style: {
																					fontSize: "0.72rem",
																					marginBottom: "4px"
																				},
																				children: "Variante"
																			}),
																			"\n",
																			/* @__PURE__ */ T.jsxs("select", {
																				defaultValue: "estandar",
																				id: "select-ficha-variante",
																				className: "form-select",
																				style: {
																					fontSize: "0.75rem",
																					padding: "6px 8px"
																				},
																				children: [
																					"\n",
																					/* @__PURE__ */ T.jsx("option", {
																						value: "estandar",
																						children: "Datos de la sesión"
																					}),
																					"\n",
																					/* @__PURE__ */ T.jsx("option", {
																						value: "alternativa",
																						children: "Situación alternativa"
																					}),
																					"\n",
																					/* @__PURE__ */ T.jsx("option", {
																						value: "refuerzo",
																						children: "Refuerzo guiado"
																					}),
																					"\n",
																					/* @__PURE__ */ T.jsx("option", {
																						value: "reto",
																						children: "Reto / Extensión"
																					}),
																					"\n"
																				]
																			}),
																			"\n"
																		] }),
																		"\n"
																	]
																}),
																"\n",
																/* @__PURE__ */ T.jsx("textarea", {
																	id: "input-ficha-prompt",
																	className: "form-textarea",
																	rows: 7,
																	readOnly: !0,
																	style: {
																		fontSize: "0.75rem",
																		fontFamily: "ui-monospace, SFMono-Regular, Consolas, monospace",
																		lineHeight: "1.35",
																		background: "var(--color-card-surface)",
																		resize: "vertical"
																	},
																	placeholder: "Primero genera la sesión para poder crear la ficha didáctica..."
																}),
																"\n",
																/* @__PURE__ */ T.jsxs("div", {
																	style: {
																		display: "flex",
																		gap: "8px",
																		marginTop: "10px"
																	},
																	children: [
																		"\n",
																		/* @__PURE__ */ T.jsxs("button", {
																			type: "button",
																			id: "btn-trigger-ficha-prompt",
																			className: "btn btn-primary btn-sm",
																			style: {
																				flex: "1",
																				fontSize: "0.78rem",
																				padding: "8px 12px"
																			},
																			children: [
																				"\n",
																				/* @__PURE__ */ T.jsx("svg", {
																					className: "ui-icon",
																					"aria-hidden": "true",
																					children: /* @__PURE__ */ T.jsx("use", { href: "#icon-sparkles" })
																				}),
																				" Generar variante\n                                "
																			]
																		}),
																		"\n",
																		/* @__PURE__ */ T.jsxs("button", {
																			type: "button",
																			id: "btn-modal-ficha-prompt",
																			className: "btn btn-ghost btn-sm",
																			style: {
																				fontSize: "0.78rem",
																				padding: "8px 12px"
																			},
																			title: "Ver prompt en ventana completa",
																			"aria-label": "Ver prompt en ventana completa",
																			children: [
																				"\n",
																				/* @__PURE__ */ T.jsx("svg", {
																					className: "ui-icon",
																					"aria-hidden": "true",
																					children: /* @__PURE__ */ T.jsx("use", { href: "#icon-expand" })
																				}),
																				"\n"
																			]
																		}),
																		"\n"
																	]
																}),
																"\n"
															]
														}),
														"\n"
													]
												}),
												"\n",
												"\n",
												"\n"
											]
										}),
										"\n",
										/* @__PURE__ */ T.jsxs("aside", {
											className: "session-planning-summary",
											"aria-labelledby": "planning-summary-heading",
											children: [
												"\n",
												/* @__PURE__ */ T.jsx("span", {
													className: "sidebar-eyebrow",
													id: "planning-summary-heading",
													children: "Tu sesión, de un vistazo"
												}),
												"\n",
												/* @__PURE__ */ T.jsx("svg", {
													className: "ui-icon planning-summary-icon",
													"aria-hidden": "true",
													children: /* @__PURE__ */ T.jsx("use", { href: "#icon-file" })
												}),
												"\n",
												/* @__PURE__ */ T.jsx("h3", {
													id: "planning-summary-title",
													children: "Tu próxima clase"
												}),
												"\n",
												/* @__PURE__ */ T.jsx("p", {
													id: "planning-summary-context",
													children: "Completa los datos de tu sesión."
												}),
												"\n",
												/* @__PURE__ */ T.jsx("dl", { id: "planning-summary-facts" }),
												"\n",
												/* @__PURE__ */ T.jsxs("div", {
													className: "planning-summary-note",
													children: [/* @__PURE__ */ T.jsx("svg", {
														className: "ui-icon",
														"aria-hidden": "true",
														children: /* @__PURE__ */ T.jsx("use", { href: "#icon-sparkles" })
													}), /* @__PURE__ */ T.jsx("p", { children: "Inicio, desarrollo y cierre. Una estructura para acompañarte en el aula." })]
												}),
												"\n"
											]
										}),
										"\n",
										"\n",
										/* @__PURE__ */ T.jsxs("div", {
											className: "sidebar-primary-action",
											children: [
												"\n",
												/* @__PURE__ */ T.jsx("span", {
													className: "sidebar-primary-hint",
													children: "Listo para crear"
												}),
												"\n",
												/* @__PURE__ */ T.jsxs("button", {
													type: "button",
													id: "btn-generate",
													className: "btn btn-primary btn-full",
													children: [
														"\n",
														/* @__PURE__ */ T.jsx("svg", {
															className: "ui-icon",
															"aria-hidden": "true",
															children: /* @__PURE__ */ T.jsx("use", { href: "#icon-sparkles" })
														}),
														" Generar sesión con IA\n                    "
													]
												}),
												"\n"
											]
										}),
										"\n"
									]
								}),
								"\n"
							]
						}),
						"\n",
						/* @__PURE__ */ T.jsx(hh, {}),
						/* @__PURE__ */ T.jsxs("div", {
							id: "design-a4-popover",
							popover: "auto",
							"aria-labelledby": "design-a4-title",
							role: "region",
							children: [
								/* @__PURE__ */ T.jsxs("div", {
									className: "design-a4-popover-heading",
									children: [/* @__PURE__ */ T.jsx("h2", {
										id: "design-a4-title",
										children: "Diseño A4"
									}), /* @__PURE__ */ T.jsx("button", {
										type: "button",
										className: "btn btn-ghost",
										popoverTarget: "design-a4-popover",
										popoverTargetAction: "hide",
										"aria-label": "Cerrar diseño A4",
										children: "Cerrar"
									})]
								}),
								/* @__PURE__ */ T.jsx("div", { id: "design-a4-popover-content" }),
								/* @__PURE__ */ T.jsx("button", {
									type: "button",
									id: "btn-ribbon-add-logo",
									className: "btn btn-ghost",
									popoverTarget: "design-a4-popover",
									popoverTargetAction: "hide",
									children: "Añadir logo al encabezado"
								})
							]
						}),
						"\n"
					]
				}),
				"\n"
			]
		}),
		"\n"
	] });
}
// react-ui/src/surfaces/CosmitoWidget.tsx
function _h() {
	return v.useEffect(() => {
		let e = window;
		e.__spacelabCosmitoMounted = !0, e.Chatbot?.init?.();
	}, []), /* @__PURE__ */ T.jsxs("div", {
		id: "chatbot-container",
		className: "chatbot-container no-print",
		children: [
			"\n",
			/* @__PURE__ */ T.jsxs("div", {
				id: "cosmito-speech",
				className: "cosmito-speech hidden",
				role: "status",
				"aria-live": "polite",
				children: [
					/* @__PURE__ */ T.jsxs("div", {
						className: "cosmito-speech-header",
						children: [/* @__PURE__ */ T.jsx("span", {
							className: "cosmito-speech-name",
							children: "Cosmito"
						}), /* @__PURE__ */ T.jsx("button", {
							type: "button",
							id: "cosmito-speech-close",
							className: "cosmito-speech-close",
							"aria-label": "Cerrar mensaje de Cosmito",
							children: /* @__PURE__ */ T.jsx("svg", {
								className: "ui-icon",
								viewBox: "0 0 24 24",
								fill: "none",
								stroke: "currentColor",
								strokeWidth: "2",
								strokeLinecap: "round",
								strokeLinejoin: "round",
								"aria-hidden": "true",
								children: /* @__PURE__ */ T.jsx("path", { d: "M18 6 6 18M6 6l12 12" })
							})
						})]
					}),
					/* @__PURE__ */ T.jsx("p", {
						id: "cosmito-speech-text",
						className: "cosmito-speech-text"
					}),
					/* @__PURE__ */ T.jsx("div", {
						id: "cosmito-speech-actions",
						className: "cosmito-speech-actions hidden",
						children: /* @__PURE__ */ T.jsx("button", {
							type: "button",
							id: "cosmito-speech-cta",
							className: "btn btn-primary btn-sm cosmito-speech-cta"
						})
					})
				]
			}),
			"\n",
			"\n",
			/* @__PURE__ */ T.jsxs("button", {
				type: "button",
				id: "chatbot-bubble",
				className: "chatbot-bubble chatbot-mascot-btn",
				title: "Preguntar a Cosmito",
				"aria-label": "Preguntar a Cosmito",
				"aria-expanded": "false",
				"aria-controls": "chatbot-window",
				children: [
					"\n",
					/* @__PURE__ */ T.jsx("span", {
						className: "chatbot-mascot-hint",
						"aria-hidden": "true",
						children: "Cosmito"
					}),
					"\n",
					/* @__PURE__ */ T.jsxs("svg", {
						className: "chatbot-mascot-svg",
						viewBox: "0 0 64 80",
						width: "82",
						height: "94",
						fill: "none",
						"aria-hidden": "true",
						children: [
							/* @__PURE__ */ T.jsxs("defs", { children: [
								/* @__PURE__ */ T.jsxs("radialGradient", {
									id: "cosmito-head-grad",
									cx: "42%",
									cy: "26%",
									r: "72%",
									children: [
										/* @__PURE__ */ T.jsx("stop", {
											offset: "0%",
											stopColor: "#A8CCFF"
										}),
										/* @__PURE__ */ T.jsx("stop", {
											offset: "48%",
											stopColor: "#5E8EFF"
										}),
										/* @__PURE__ */ T.jsx("stop", {
											offset: "100%",
											stopColor: "#2E56D6"
										})
									]
								}),
								/* @__PURE__ */ T.jsxs("radialGradient", {
									id: "cosmito-body-grad",
									cx: "42%",
									cy: "24%",
									r: "76%",
									children: [
										/* @__PURE__ */ T.jsx("stop", {
											offset: "0%",
											stopColor: "#86B1FF"
										}),
										/* @__PURE__ */ T.jsx("stop", {
											offset: "52%",
											stopColor: "#4C7CF3"
										}),
										/* @__PURE__ */ T.jsx("stop", {
											offset: "100%",
											stopColor: "#294BC0"
										})
									]
								}),
								/* @__PURE__ */ T.jsxs("linearGradient", {
									id: "cosmito-visor-grad",
									x1: "0%",
									y1: "0%",
									x2: "0%",
									y2: "100%",
									children: [/* @__PURE__ */ T.jsx("stop", {
										offset: "0%",
										stopColor: "#1E2E5E"
									}), /* @__PURE__ */ T.jsx("stop", {
										offset: "100%",
										stopColor: "#0D1532"
									})]
								}),
								/* @__PURE__ */ T.jsx("clipPath", {
									id: "cosmito-visor-clip",
									children: /* @__PURE__ */ T.jsx("rect", {
										x: "17",
										y: "19.5",
										width: "30",
										height: "19.5",
										rx: "7"
									})
								})
							] }),
							/* @__PURE__ */ T.jsx("ellipse", {
								className: "mascot-shadow",
								cx: "32",
								cy: "74.5",
								rx: "15",
								ry: "3.6",
								fill: "#0F172A"
							}),
							/* @__PURE__ */ T.jsx("g", {
								className: "mascot-float",
								children: /* @__PURE__ */ T.jsxs("g", {
									className: "mascot-action",
									children: [
										/* @__PURE__ */ T.jsxs("g", {
											className: "mascot-fx-zzz",
											"aria-hidden": "true",
											children: [/* @__PURE__ */ T.jsx("path", {
												d: "M47 9h5l-5 5h5",
												stroke: "#76F3FF",
												strokeWidth: "1.9",
												strokeLinecap: "round",
												strokeLinejoin: "round"
											}), /* @__PURE__ */ T.jsx("path", {
												d: "M54 3h4l-4 4h4",
												stroke: "#9EC0FF",
												strokeWidth: "1.6",
												strokeLinecap: "round",
												strokeLinejoin: "round"
											})]
										}),
										/* @__PURE__ */ T.jsxs("g", {
											className: "mascot-fx-sparkles",
											"aria-hidden": "true",
											children: [
												/* @__PURE__ */ T.jsx("path", {
													className: "mascot-sparkle-1",
													d: "M10 8l1.3 3.1 3.1 1.3-3.1 1.3L10 16.8l-1.3-3.1-3.1-1.3 3.1-1.3z",
													fill: "#76F3FF"
												}),
												/* @__PURE__ */ T.jsx("path", {
													className: "mascot-sparkle-2",
													d: "M54 6l1.4 3.4 3.4 1.4-3.4 1.4L54 15.6l-1.4-3.4-3.4-1.4 3.4-1.4z",
													fill: "#FDE047"
												}),
												/* @__PURE__ */ T.jsx("path", {
													className: "mascot-sparkle-3",
													d: "M57 24l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z",
													fill: "#76F3FF"
												})
											]
										}),
										/* @__PURE__ */ T.jsxs("g", {
											className: "mascot-torso-group",
											children: [
												/* @__PURE__ */ T.jsx("g", {
													className: "mascot-arm-left-wrap",
													children: /* @__PURE__ */ T.jsx("path", {
														className: "mascot-arm-left",
														d: "M18 46.5c-4.5 1-7.2 4.4-6.2 7.4.8 2.4 3.5 3.1 6.1 1.6 1.5-.9 2.4-2.5 2.7-4.5",
														fill: "url(#cosmito-body-grad)",
														stroke: "#0F172A",
														strokeWidth: "2.4",
														strokeLinecap: "round",
														strokeLinejoin: "round"
													})
												}),
												/* @__PURE__ */ T.jsx("g", {
													className: "mascot-arm-right",
													children: /* @__PURE__ */ T.jsx("path", {
														d: "M46 46.5c4.5 1 7.2 4.4 6.2 7.4-.8 2.4-3.5 3.1-6.1 1.6-1.5-.9-2.4-2.5-2.7-4.5",
														fill: "url(#cosmito-body-grad)",
														stroke: "#0F172A",
														strokeWidth: "2.4",
														strokeLinecap: "round",
														strokeLinejoin: "round"
													})
												}),
												/* @__PURE__ */ T.jsxs("g", {
													className: "mascot-legs",
													children: [
														/* @__PURE__ */ T.jsx("path", {
															className: "mascot-leg-left",
															d: "M22 54.5v9.2c0 2.7 2 4.6 4.6 4.6s4.4-1.8 4.4-4.6v-7.5",
															fill: "url(#cosmito-body-grad)",
															stroke: "#0F172A",
															strokeWidth: "2.5",
															strokeLinecap: "round",
															strokeLinejoin: "round"
														}),
														/* @__PURE__ */ T.jsx("path", {
															className: "mascot-leg-right",
															d: "M33 56.2v7.5c0 2.8 1.9 4.6 4.4 4.6s4.6-1.9 4.6-4.6v-9.2",
															fill: "url(#cosmito-body-grad)",
															stroke: "#0F172A",
															strokeWidth: "2.5",
															strokeLinecap: "round",
															strokeLinejoin: "round"
														}),
														/* @__PURE__ */ T.jsx("path", {
															d: "M24.6 64.6h3.4M36 64.6h3.4",
															stroke: "#B6D3FF",
															strokeWidth: "1.6",
															strokeLinecap: "round",
															opacity: "0.82"
														})
													]
												}),
												/* @__PURE__ */ T.jsx("rect", {
													x: "20.5",
													y: "42",
													width: "23",
													height: "16.5",
													rx: "7.5",
													fill: "url(#cosmito-body-grad)",
													stroke: "#0F172A",
													strokeWidth: "2.4"
												}),
												/* @__PURE__ */ T.jsx("ellipse", {
													cx: "32",
													cy: "43.5",
													rx: "10",
													ry: "2.6",
													fill: "#172A6B",
													opacity: "0.45"
												}),
												/* @__PURE__ */ T.jsx("path", {
													d: "M24 46.8c2.2-1.6 6-2.2 10-1.8",
													stroke: "#B6D3FF",
													strokeWidth: "1.8",
													strokeLinecap: "round",
													opacity: "0.72"
												}),
												/* @__PURE__ */ T.jsxs("g", {
													className: "mascot-chest",
													children: [
														/* @__PURE__ */ T.jsx("g", {
															className: "mascot-chest-prompt",
															children: /* @__PURE__ */ T.jsx("path", {
																d: "M27.5 48.2l3.8 2.6-3.8 2.6M34.2 53.2h4.2",
																stroke: "#FFFFFF",
																strokeWidth: "2.2",
																strokeLinecap: "round",
																strokeLinejoin: "round"
															})
														}),
														/* @__PURE__ */ T.jsx("g", {
															className: "mascot-chest-heart",
															children: /* @__PURE__ */ T.jsx("path", {
																d: "M32 54.4s-4.4-2.6-4.4-5.2a2.4 2.4 0 0 1 4.4-1.3 2.4 2.4 0 0 1 4.4 1.3c0 2.6-4.4 5.2-4.4 5.2z",
																fill: "#FF9ED2"
															})
														}),
														/* @__PURE__ */ T.jsx("g", {
															className: "mascot-chest-spark",
															children: /* @__PURE__ */ T.jsx("path", {
																d: "M32 46.8l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z",
																fill: "#FDE047"
															})
														})
													]
												})
											]
										}),
										/* @__PURE__ */ T.jsxs("g", {
											className: "mascot-head",
											children: [/* @__PURE__ */ T.jsxs("g", {
												className: "mascot-cloud-back",
												children: [
													/* @__PURE__ */ T.jsx("path", {
														d: "M18.2 41.2c-5.6-.8-9.2-5.4-8.4-10.8.5-3.4 2.7-6.1 5.7-7.4-.4-5.9 3.7-11.2 9.7-11.9 2.3-.3 4.5.2 6.5 1.3 2.5-3.2 6.7-4.9 11-4.1 5.6 1 9.5 5.9 9.2 11.4 3.4 1.6 5.6 5 5.4 9-.3 5.7-5 10.6-10.8 11.4l-28.3 1.1z",
														fill: "url(#cosmito-head-grad)",
														stroke: "#0F172A",
														strokeWidth: "2.4",
														strokeLinejoin: "round"
													}),
													/* @__PURE__ */ T.jsx("ellipse", {
														cx: "26",
														cy: "17.5",
														rx: "7",
														ry: "4.4",
														fill: "#CBE0FF",
														opacity: "0.52"
													}),
													/* @__PURE__ */ T.jsx("ellipse", {
														cx: "42",
														cy: "16.5",
														rx: "6.2",
														ry: "3.8",
														fill: "#CBE0FF",
														opacity: "0.45"
													}),
													/* @__PURE__ */ T.jsx("path", {
														d: "M19.8 18.4c1.3-3.1 4.1-5.1 7.4-5.3M32.4 11.9c3.2-1.4 6.8-1 9.5 1",
														stroke: "#DCEBFF",
														strokeWidth: "2.4",
														strokeLinecap: "round",
														opacity: "0.82"
													})
												]
											}), /* @__PURE__ */ T.jsxs("g", {
												className: "mascot-visor",
												children: [
													/* @__PURE__ */ T.jsx("rect", {
														x: "17",
														y: "19.5",
														width: "30",
														height: "19.5",
														rx: "7",
														fill: "url(#cosmito-visor-grad)",
														stroke: "#0F172A",
														strokeWidth: "2.4"
													}),
													/* @__PURE__ */ T.jsx("path", {
														d: "M21 22.2h16",
														stroke: "#6488D8",
														strokeWidth: "1.4",
														strokeLinecap: "round",
														opacity: "0.42"
													}),
													/* @__PURE__ */ T.jsx("g", {
														clipPath: "url(#cosmito-visor-clip)",
														children: /* @__PURE__ */ T.jsxs("g", {
															className: "mascot-gaze",
															children: [
																/* @__PURE__ */ T.jsxs("g", {
																	className: "mascot-eyes-idle",
																	children: [
																		/* @__PURE__ */ T.jsx("rect", {
																			x: "24.2",
																			y: "25.8",
																			width: "4.4",
																			height: "6.8",
																			rx: "2.2",
																			fill: "#76F3FF"
																		}),
																		/* @__PURE__ */ T.jsx("rect", {
																			x: "35.4",
																			y: "25.8",
																			width: "4.4",
																			height: "6.8",
																			rx: "2.2",
																			fill: "#76F3FF"
																		}),
																		/* @__PURE__ */ T.jsx("circle", {
																			cx: "25.6",
																			cy: "27.4",
																			r: "1",
																			fill: "#E0FDFF"
																		}),
																		/* @__PURE__ */ T.jsx("circle", {
																			cx: "36.8",
																			cy: "27.4",
																			r: "1",
																			fill: "#E0FDFF"
																		})
																	]
																}),
																/* @__PURE__ */ T.jsxs("g", {
																	className: "mascot-eyes-happy",
																	children: [
																		/* @__PURE__ */ T.jsx("ellipse", {
																			className: "mascot-blush",
																			cx: "22.5",
																			cy: "33.2",
																			rx: "2.4",
																			ry: "1.3",
																			fill: "#FF8EC7",
																			opacity: "0.82"
																		}),
																		/* @__PURE__ */ T.jsx("ellipse", {
																			className: "mascot-blush",
																			cx: "41.5",
																			cy: "33.2",
																			rx: "2.4",
																			ry: "1.3",
																			fill: "#FF8EC7",
																			opacity: "0.82"
																		}),
																		/* @__PURE__ */ T.jsx("path", {
																			d: "M23.5 30.2c1.2-2.8 4.4-2.8 5.6 0",
																			stroke: "#76F3FF",
																			strokeWidth: "2.6",
																			strokeLinecap: "round"
																		}),
																		/* @__PURE__ */ T.jsx("path", {
																			d: "M34.9 30.2c1.2-2.8 4.4-2.8 5.6 0",
																			stroke: "#76F3FF",
																			strokeWidth: "2.6",
																			strokeLinecap: "round"
																		})
																	]
																}),
																/* @__PURE__ */ T.jsxs("g", {
																	className: "mascot-eyes-wink",
																	children: [
																		/* @__PURE__ */ T.jsx("ellipse", {
																			className: "mascot-blush",
																			cx: "22.5",
																			cy: "33.2",
																			rx: "2.4",
																			ry: "1.3",
																			fill: "#FF8EC7",
																			opacity: "0.72"
																		}),
																		/* @__PURE__ */ T.jsx("ellipse", {
																			className: "mascot-blush",
																			cx: "41.5",
																			cy: "33.2",
																			rx: "2.4",
																			ry: "1.3",
																			fill: "#FF8EC7",
																			opacity: "0.72"
																		}),
																		/* @__PURE__ */ T.jsx("rect", {
																			x: "24.2",
																			y: "25.8",
																			width: "4.4",
																			height: "6.8",
																			rx: "2.2",
																			fill: "#76F3FF"
																		}),
																		/* @__PURE__ */ T.jsx("circle", {
																			cx: "25.6",
																			cy: "27.4",
																			r: "1",
																			fill: "#E0FDFF"
																		}),
																		/* @__PURE__ */ T.jsx("path", {
																			d: "M34.5 29.8c1.3-2.5 4.4-2.5 5.7 0",
																			stroke: "#76F3FF",
																			strokeWidth: "2.6",
																			strokeLinecap: "round"
																		})
																	]
																}),
																/* @__PURE__ */ T.jsxs("g", {
																	className: "mascot-eyes-sleepy",
																	children: [/* @__PURE__ */ T.jsx("path", {
																		d: "M23.6 29.4c1.2 2.2 4.2 2.2 5.4 0",
																		stroke: "#76F3FF",
																		strokeWidth: "2.3",
																		strokeLinecap: "round",
																		opacity: "0.82"
																	}), /* @__PURE__ */ T.jsx("path", {
																		d: "M35 29.4c1.2 2.2 4.2 2.2 5.4 0",
																		stroke: "#76F3FF",
																		strokeWidth: "2.3",
																		strokeLinecap: "round",
																		opacity: "0.82"
																	})]
																}),
																/* @__PURE__ */ T.jsxs("g", {
																	className: "mascot-eyes-surprised",
																	children: [
																		/* @__PURE__ */ T.jsx("circle", {
																			cx: "26.4",
																			cy: "29.2",
																			r: "3.4",
																			fill: "#76F3FF"
																		}),
																		/* @__PURE__ */ T.jsx("circle", {
																			cx: "37.6",
																			cy: "29.2",
																			r: "3.4",
																			fill: "#76F3FF"
																		}),
																		/* @__PURE__ */ T.jsx("circle", {
																			cx: "27.4",
																			cy: "28",
																			r: "1.2",
																			fill: "#FFFFFF"
																		}),
																		/* @__PURE__ */ T.jsx("circle", {
																			cx: "38.6",
																			cy: "28",
																			r: "1.2",
																			fill: "#FFFFFF"
																		})
																	]
																}),
																/* @__PURE__ */ T.jsxs("g", {
																	className: "mascot-eyes-tickled",
																	children: [
																		/* @__PURE__ */ T.jsx("ellipse", {
																			className: "mascot-blush",
																			cx: "22.5",
																			cy: "33.2",
																			rx: "2.6",
																			ry: "1.4",
																			fill: "#FF8EC7",
																			opacity: "0.95"
																		}),
																		/* @__PURE__ */ T.jsx("ellipse", {
																			className: "mascot-blush",
																			cx: "41.5",
																			cy: "33.2",
																			rx: "2.6",
																			ry: "1.4",
																			fill: "#FF8EC7",
																			opacity: "0.95"
																		}),
																		/* @__PURE__ */ T.jsx("path", {
																			d: "M23.8 26.8l4.4 2.4-4.4 2.4",
																			stroke: "#76F3FF",
																			strokeWidth: "2.5",
																			strokeLinecap: "round",
																			strokeLinejoin: "round"
																		}),
																		/* @__PURE__ */ T.jsx("path", {
																			d: "M40.2 26.8l-4.4 2.4 4.4 2.4",
																			stroke: "#76F3FF",
																			strokeWidth: "2.5",
																			strokeLinecap: "round",
																			strokeLinejoin: "round"
																		})
																	]
																}),
																/* @__PURE__ */ T.jsxs("g", {
																	className: "mascot-eyes-thinking",
																	children: [
																		/* @__PURE__ */ T.jsx("circle", {
																			className: "thinking-dot-1",
																			cx: "24.5",
																			cy: "29.2",
																			r: "2.1",
																			fill: "#76F3FF"
																		}),
																		/* @__PURE__ */ T.jsx("circle", {
																			className: "thinking-dot-2",
																			cx: "32",
																			cy: "29.2",
																			r: "2.1",
																			fill: "#76F3FF"
																		}),
																		/* @__PURE__ */ T.jsx("circle", {
																			className: "thinking-dot-3",
																			cx: "39.5",
																			cy: "29.2",
																			r: "2.1",
																			fill: "#76F3FF"
																		})
																	]
																})
															]
														})
													})
												]
											})]
										})
									]
								})
							})
						]
					}),
					"\n"
				]
			}),
			"\n",
			"\n",
			/* @__PURE__ */ T.jsxs("div", {
				id: "chatbot-window",
				className: "chatbot-window glass-card hidden",
				children: [
					"\n",
					/* @__PURE__ */ T.jsxs("div", {
						className: "chatbot-header",
						children: [
							"\n",
							/* @__PURE__ */ T.jsxs("div", {
								className: "chatbot-header-info",
								children: [
									"\n",
									/* @__PURE__ */ T.jsxs("span", {
										className: "chatbot-header-avatar",
										"aria-hidden": "true",
										children: [/* @__PURE__ */ T.jsxs("svg", {
											viewBox: "0 0 40 36",
											width: "28",
											height: "26",
											fill: "none",
											children: [
												/* @__PURE__ */ T.jsx("path", {
													d: "M8.5 30.5c-4-.6-6.6-4-6-8 .4-2.5 2-4.4 4.2-5.4-.3-4.3 2.7-8.2 7.1-8.7 1.7-.2 3.3.2 4.8 1 1.8-2.4 4.9-3.6 8.1-3 4.1.7 7 4.3 6.7 8.4 2.5 1.2 4.1 3.7 4 6.6-.2 4.2-3.7 7.8-8 8.4l-20.9.7z",
													fill: "#5B8BFF",
													stroke: "#0F172A",
													strokeWidth: "2.2",
													strokeLinejoin: "round"
												}),
												/* @__PURE__ */ T.jsx("rect", {
													x: "9.5",
													y: "13.5",
													width: "21",
													height: "13.5",
													rx: "5",
													fill: "#131F42",
													stroke: "#0F172A",
													strokeWidth: "2"
												}),
												/* @__PURE__ */ T.jsx("path", {
													d: "M14.5 20.6c.8-1.9 2.9-1.9 3.7 0M21.8 20.6c.8-1.9 2.9-1.9 3.7 0",
													stroke: "#76F3FF",
													strokeWidth: "2.2",
													strokeLinecap: "round"
												})
											]
										}), /* @__PURE__ */ T.jsx("span", { className: "chatbot-dot" })]
									}),
									"\n",
									/* @__PURE__ */ T.jsxs("div", { children: [
										"\n",
										/* @__PURE__ */ T.jsx("h4", {
											className: "chatbot-title",
											children: "Cosmito"
										}),
										"\n",
										/* @__PURE__ */ T.jsx("span", {
											className: "chatbot-subtitle",
											children: "Copiloto pedagógico de Space Lab"
										}),
										"\n"
									] }),
									"\n"
								]
							}),
							"\n",
							/* @__PURE__ */ T.jsx("button", {
								type: "button",
								id: "btn-close-chatbot",
								className: "btn-close-chat",
								"aria-label": "Cerrar copiloto",
								children: /* @__PURE__ */ T.jsx("svg", {
									className: "ui-icon",
									viewBox: "0 0 24 24",
									fill: "none",
									stroke: "currentColor",
									strokeWidth: "2",
									strokeLinecap: "round",
									strokeLinejoin: "round",
									"aria-hidden": "true",
									children: /* @__PURE__ */ T.jsx("path", { d: "M18 6 6 18M6 6l12 12" })
								})
							}),
							"\n"
						]
					}),
					"\n",
					/* @__PURE__ */ T.jsxs("div", {
						id: "chatbot-messages",
						className: "chatbot-messages",
						children: [
							"\n",
							/* @__PURE__ */ T.jsxs("div", {
								className: "chat-message bot",
								children: [
									"\n",
									/* @__PURE__ */ T.jsx("div", {
										className: "message-bubble",
										children: "\n                        ¡Hola! Soy Cosmito, tu copiloto pedagógico de Space Lab. ¿En qué puedo ayudarte hoy con tus sesiones o\n                        el Currículo Nacional?\n                    "
									}),
									"\n"
								]
							}),
							"\n"
						]
					}),
					"\n",
					/* @__PURE__ */ T.jsxs("div", {
						className: "chatbot-input-container",
						children: [
							"\n",
							/* @__PURE__ */ T.jsx("input", {
								type: "text",
								id: "chatbot-input",
								placeholder: "Pregunta algo sobre tu sesión...",
								"aria-label": "Escribe tu pregunta para Cosmito",
								autoComplete: "off"
							}),
							"\n",
							/* @__PURE__ */ T.jsxs("button", {
								type: "button",
								id: "btn-send-chat",
								className: "btn btn-accent btn-icon-only",
								"aria-label": "Enviar mensaje al copiloto",
								children: [
									"\n",
									/* @__PURE__ */ T.jsx("svg", {
										className: "ui-icon",
										viewBox: "0 0 24 24",
										fill: "none",
										stroke: "currentColor",
										strokeWidth: "2",
										strokeLinecap: "round",
										strokeLinejoin: "round",
										"aria-hidden": "true",
										children: /* @__PURE__ */ T.jsx("path", { d: "M5 12h14m-6-6 6 6-6 6" })
									}),
									"\n"
								]
							}),
							"\n"
						]
					}),
					"\n"
				]
			}),
			"\n"
		]
	});
}
// react-ui/src/surfaces/LogoGallery.tsx
function vh() {
	return /* @__PURE__ */ T.jsxs(T.Fragment, { children: [
		" ",
		"\n",
		/* @__PURE__ */ T.jsxs("div", {
			id: "logos-gallery-modal",
			className: "load-modal hidden no-print",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "logos-gallery-title",
			style: { zIndex: "9998" },
			children: [
				"\n",
				/* @__PURE__ */ T.jsxs("div", {
					className: "load-modal-content glass-card",
					style: {
						maxWidth: "520px",
						padding: "2rem",
						position: "relative"
					},
					children: [
						"\n",
						/* @__PURE__ */ T.jsx("button", {
							id: "btn-close-gallery-modal",
							className: "btn btn-ghost btn-sm",
							"aria-label": "Cerrar",
							style: {
								position: "absolute",
								top: "1rem",
								right: "1rem",
								color: "var(--color-muted-foreground)",
								cursor: "pointer",
								background: "none",
								border: "none",
								padding: "0"
							},
							children: /* @__PURE__ */ T.jsx("svg", {
								className: "ui-icon",
								"aria-hidden": "true",
								children: /* @__PURE__ */ T.jsx("use", { href: "#icon-close" })
							})
						}),
						"\n",
						/* @__PURE__ */ T.jsxs("h3", {
							id: "logos-gallery-title",
							style: {
								margin: "0 0 1rem 0",
								fontSize: "1.2rem",
								color: "var(--color-foreground)",
								fontWeight: "700",
								display: "flex",
								alignItems: "center",
								gap: "8px"
							},
							children: [/* @__PURE__ */ T.jsx("svg", {
								className: "ui-icon",
								"aria-hidden": "true",
								children: /* @__PURE__ */ T.jsx("use", { href: "#icon-image" })
							}), " Galería de Logos del Encabezado"]
						}),
						"\n",
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							id: "modal-logo-dropzone",
							className: "source-file-dropzone",
							style: {
								border: "2px dashed var(--color-border-control)",
								background: "var(--color-primary-dim)",
								borderRadius: "12px",
								padding: "20px",
								textAlign: "center",
								cursor: "pointer",
								transition: "all 0.2s",
								marginBottom: "1.5rem"
							},
							children: [
								"\n",
								/* @__PURE__ */ T.jsx("span", {
									className: "icon",
									style: {
										display: "block",
										marginBottom: "8px"
									},
									children: /* @__PURE__ */ T.jsx("svg", {
										className: "ui-icon",
										"aria-hidden": "true",
										children: /* @__PURE__ */ T.jsx("use", { href: "#icon-upload" })
									})
								}),
								"\n",
								/* @__PURE__ */ T.jsxs("span", {
									className: "text",
									style: {
										fontSize: "0.8rem",
										color: "var(--color-muted-foreground)",
										lineHeight: "1.4"
									},
									children: [
										"Sube tu logo para el encabezado (PNG, JPG)",
										/* @__PURE__ */ T.jsx("br", {}),
										/* @__PURE__ */ T.jsx("strong", {
											style: { color: "var(--color-primary)" },
											children: "Se comprimirá automáticamente"
										}),
										" para un rendimiento ultra-rápido"
									]
								}),
								"\n",
								/* @__PURE__ */ T.jsx("input", {
									type: "file",
									id: "input-modal-upload-logo",
									accept: "image/png,image/jpeg,image/webp",
									className: "hidden"
								}),
								"\n"
							]
						}),
						"\n",
						"\n",
						/* @__PURE__ */ T.jsx("div", {
							className: "toolbar-divider",
							style: {
								margin: "1.5rem 0",
								background: "var(--color-border)",
								height: "1px",
								width: "100%"
							}
						}),
						"\n",
						"\n",
						/* @__PURE__ */ T.jsx("h4", {
							style: {
								margin: "0 0 0.75rem 0",
								fontSize: "0.9rem",
								color: "var(--color-foreground)"
							},
							children: "Tus logos subidos previamente:"
						}),
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							id: "modal-logos-container",
							style: {
								display: "grid",
								gridTemplateColumns: "repeat(4, 1fr)",
								gap: "10px",
								maxHeight: "200px",
								overflowY: "auto",
								padding: "8px",
								background: "var(--color-card-surface)",
								borderRadius: "8px",
								border: "1px solid var(--color-border)",
								marginBottom: "1.5rem"
							},
							children: ["\n", "\n"]
						}),
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							style: {
								display: "flex",
								justifyContent: "flex-end",
								gap: "8px"
							},
							children: [
								"\n",
								/* @__PURE__ */ T.jsx("button", {
									type: "button",
									id: "btn-modal-gallery-close",
									className: "btn btn-ghost btn-sm",
									style: {
										fontSize: "0.8rem",
										padding: "6px 16px"
									},
									children: "Cerrar"
								}),
								"\n"
							]
						}),
						"\n"
					]
				}),
				"\n"
			]
		}),
		"\n"
	] });
}
// react-ui/src/surfaces/RefineText.tsx
function yh() {
	return /* @__PURE__ */ T.jsxs(T.Fragment, { children: [
		" ",
		"\n",
		/* @__PURE__ */ T.jsxs("div", {
			id: "refine-text-modal",
			className: "load-modal hidden no-print",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "refine-text-title",
			style: { zIndex: "9999" },
			children: [
				"\n",
				/* @__PURE__ */ T.jsxs("div", {
					className: "load-modal-content glass-card",
					style: {
						maxWidth: "485px",
						padding: "2rem",
						position: "relative"
					},
					children: [
						"\n",
						/* @__PURE__ */ T.jsx("button", {
							id: "btn-close-refine-modal",
							className: "btn btn-ghost btn-sm",
							"aria-label": "Cerrar",
							style: {
								position: "absolute",
								top: "1rem",
								right: "1rem",
								color: "var(--color-muted-foreground)",
								cursor: "pointer",
								background: "none",
								border: "none",
								padding: "0"
							},
							children: /* @__PURE__ */ T.jsx("svg", {
								className: "ui-icon",
								"aria-hidden": "true",
								children: /* @__PURE__ */ T.jsx("use", { href: "#icon-close" })
							})
						}),
						"\n",
						/* @__PURE__ */ T.jsxs("h3", {
							id: "refine-text-title",
							style: {
								margin: "0 0 1rem 0",
								fontSize: "1.2rem",
								color: "var(--color-foreground)",
								fontWeight: "700",
								display: "flex",
								alignItems: "center",
								gap: "8px"
							},
							children: [/* @__PURE__ */ T.jsx("svg", {
								className: "ui-icon",
								"aria-hidden": "true",
								children: /* @__PURE__ */ T.jsx("use", { href: "#icon-sparkles" })
							}), " Refinar Texto con IA"]
						}),
						"\n",
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							style: {
								background: "var(--color-card-surface)",
								border: "1px solid var(--color-border)",
								padding: "12px",
								borderRadius: "8px",
								marginBottom: "1.25rem",
								maxHeight: "100px",
								overflowY: "auto"
							},
							children: [
								"\n",
								/* @__PURE__ */ T.jsx("label", {
									style: {
										display: "block",
										fontSize: "0.75rem",
										color: "var(--text-muted)",
										marginBottom: "4px",
										fontWeight: "600"
									},
									children: "Texto seleccionado:"
								}),
								"\n",
								/* @__PURE__ */ T.jsx("p", {
									id: "refine-text-preview",
									style: {
										fontSize: "0.8rem",
										color: "var(--color-foreground)",
										margin: "0",
										fontStyle: "italic",
										whiteSpace: "pre-wrap"
									}
								}),
								"\n"
							]
						}),
						"\n",
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							className: "form-group",
							style: { marginBottom: "1.25rem" },
							children: [
								"\n",
								/* @__PURE__ */ T.jsx("label", {
									className: "form-label",
									style: {
										fontSize: "0.85rem",
										fontWeight: "600",
										marginBottom: "8px",
										display: "block"
									},
									children: "¿Cómo deseas refinarlo?"
								}),
								"\n",
								/* @__PURE__ */ T.jsxs("div", {
									style: {
										display: "grid",
										gridTemplateColumns: "repeat(2, 1fr)",
										gap: "8px",
										marginBottom: "12px"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("button", {
											type: "button",
											className: "btn btn-ghost btn-sm refine-opt-btn active",
											"data-instruction": "Hazlo más formal, claro y profesional. Mantén un tono pedagógico adecuado.",
											children: "Más Formal"
										}),
										"\n",
										/* @__PURE__ */ T.jsx("button", {
											type: "button",
											className: "btn btn-ghost btn-sm refine-opt-btn",
											"data-instruction": "Hazlo mucho más sencillo, explicativo y fácil de entender para niños.",
											children: "Más Sencillo"
										}),
										"\n",
										/* @__PURE__ */ T.jsx("button", {
											type: "button",
											className: "btn btn-ghost btn-sm refine-opt-btn",
											"data-instruction": "Reescríbelo con un tono lúdico, divertido, entusiasta y chistoso para enganchar a los estudiantes.",
											children: "Más Divertido"
										}),
										"\n",
										/* @__PURE__ */ T.jsx("button", {
											type: "button",
											className: "btn btn-ghost btn-sm refine-opt-btn",
											"data-instruction": "Corrige estrictamente cualquier error de ortografía, puntuación o gramática sin alterar su sentido.",
											children: "Corregir Ortografía"
										}),
										"\n"
									]
								}),
								"\n"
							]
						}),
						"\n",
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							className: "form-group",
							style: { marginBottom: "1.5rem" },
							children: [
								"\n",
								/* @__PURE__ */ T.jsx("label", {
									htmlFor: "input-refine-custom",
									className: "form-label",
									style: {
										fontSize: "0.8rem",
										fontWeight: "600",
										marginBottom: "6px"
									},
									children: "O escribe una orden personalizada:"
								}),
								"\n",
								/* @__PURE__ */ T.jsx("textarea", {
									id: "input-refine-custom",
									className: "form-textarea",
									rows: 2,
									style: {
										fontSize: "0.8rem",
										background: "var(--color-card-surface)",
										border: "1px solid var(--color-border-control)",
										width: "100%",
										borderRadius: "6px",
										padding: "8px",
										color: "var(--color-foreground)"
									},
									placeholder: "Ej. Escríbelo en forma de rima, tradúcelo a quechua, agrega preguntas..."
								}),
								"\n"
							]
						}),
						"\n",
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							style: {
								display: "flex",
								justifyContent: "flex-end",
								gap: "8px"
							},
							children: [
								"\n",
								/* @__PURE__ */ T.jsx("button", {
									type: "button",
									id: "btn-refine-cancel",
									className: "btn btn-ghost btn-sm",
									style: {
										fontSize: "0.8rem",
										padding: "6px 16px"
									},
									children: "Cancelar"
								}),
								"\n",
								/* @__PURE__ */ T.jsxs("button", {
									type: "button",
									id: "btn-refine-submit",
									className: "btn btn-primary btn-sm",
									style: {
										fontSize: "0.8rem",
										padding: "6px 16px",
										fontWeight: "600"
									},
									children: [/* @__PURE__ */ T.jsx("svg", {
										className: "ui-icon",
										"aria-hidden": "true",
										children: /* @__PURE__ */ T.jsx("use", { href: "#icon-sparkles" })
									}), " Refinar"]
								}),
								"\n"
							]
						}),
						"\n"
					]
				}),
				"\n"
			]
		}),
		"\n"
	] });
}
// react-ui/src/surfaces/SessionLibraryDialog.tsx
function bh() {
	return /* @__PURE__ */ T.jsxs(T.Fragment, { children: [
		" ",
		"\n",
		/* @__PURE__ */ T.jsxs("div", {
			id: "load-modal",
			className: "load-modal hidden",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "load-modal-title",
			children: [
				"\n",
				/* @__PURE__ */ T.jsxs("div", {
					className: "load-modal-content glass-card",
					children: [
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							className: "load-modal-header",
							children: [
								"\n",
								/* @__PURE__ */ T.jsxs("h3", {
									id: "load-modal-title",
									children: [/* @__PURE__ */ T.jsx("svg", {
										className: "ui-icon",
										"aria-hidden": "true",
										children: /* @__PURE__ */ T.jsx("use", { href: "#icon-folder" })
									}), " Cargar Sesión Guardada"]
								}),
								"\n",
								/* @__PURE__ */ T.jsx("button", {
									id: "btn-close-load",
									className: "btn btn-ghost btn-sm",
									"aria-label": "Cerrar",
									children: /* @__PURE__ */ T.jsx("svg", {
										className: "ui-icon",
										"aria-hidden": "true",
										children: /* @__PURE__ */ T.jsx("use", { href: "#icon-close" })
									})
								}),
								"\n"
							]
						}),
						"\n",
						/* @__PURE__ */ T.jsxs("ul", {
							id: "load-list",
							className: "load-list",
							children: [
								"\n",
								/* @__PURE__ */ T.jsx("li", {
									className: "saved-empty",
									children: "No hay sesiones guardadas"
								}),
								"\n"
							]
						}),
						"\n"
					]
				}),
				"\n"
			]
		}),
		"\n"
	] });
}
// react-ui/src/surfaces/EditorOverlays.tsx
function xh() {
	return /* @__PURE__ */ T.jsxs(T.Fragment, { children: [
		" ",
		"\n",
		/* @__PURE__ */ T.jsx(_h, {}),
		"\n",
		/* @__PURE__ */ T.jsx(bh, {}),
		"\n",
		"\n",
		/* @__PURE__ */ T.jsxs("div", {
			id: "logo-editor-popover",
			className: "logo-editor-popover hidden no-print",
			role: "dialog",
			"aria-label": "Ajustes de Logo",
			style: {
				position: "absolute",
				display: "none"
			},
			children: [
				"\n",
				/* @__PURE__ */ T.jsxs("div", {
					className: "popover-header",
					style: {
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						borderBottom: "1px solid var(--color-border)",
						paddingBottom: "8px"
					},
					children: [
						"\n",
						/* @__PURE__ */ T.jsxs("h4", {
							style: {
								margin: "0",
								fontSize: "0.9rem",
								color: "var(--color-foreground)",
								fontWeight: "600"
							},
							children: [/* @__PURE__ */ T.jsx("svg", {
								className: "ui-icon",
								"aria-hidden": "true",
								children: /* @__PURE__ */ T.jsx("use", { href: "#icon-image" })
							}), " Ajustes de Logo"]
						}),
						"\n",
						/* @__PURE__ */ T.jsx("button", {
							type: "button",
							id: "logo-editor-close",
							className: "popover-close-btn",
							"aria-label": "Cerrar",
							style: {
								background: "none",
								border: "none",
								color: "var(--color-muted-foreground)",
								cursor: "pointer",
								padding: "0",
								lineHeight: "1"
							},
							children: /* @__PURE__ */ T.jsx("svg", {
								className: "ui-icon",
								"aria-hidden": "true",
								children: /* @__PURE__ */ T.jsx("use", { href: "#icon-close" })
							})
						}),
						"\n"
					]
				}),
				"\n",
				/* @__PURE__ */ T.jsxs("div", {
					className: "popover-body",
					style: {
						padding: "12px 0 0 0",
						display: "flex",
						flexDirection: "column",
						gap: "12px"
					},
					children: [
						"\n",
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							className: "popover-action-row",
							style: {
								display: "flex",
								gap: "6px",
								flexWrap: "wrap"
							},
							children: [
								"\n",
								/* @__PURE__ */ T.jsxs("button", {
									type: "button",
									id: "logo-editor-gallery-trigger",
									className: "btn btn-ghost btn-sm",
									style: {
										flex: "1.5",
										fontSize: "0.75rem",
										padding: "4px 8px",
										minWidth: "100px"
									},
									children: [/* @__PURE__ */ T.jsx("svg", {
										className: "ui-icon",
										"aria-hidden": "true",
										children: /* @__PURE__ */ T.jsx("use", { href: "#icon-image" })
									}), " Galería / Subir"]
								}),
								"\n",
								/* @__PURE__ */ T.jsxs("button", {
									type: "button",
									id: "logo-editor-swap",
									className: "btn btn-ghost btn-sm",
									style: {
										flex: "1",
										fontSize: "0.75rem",
										padding: "4px 8px"
									},
									title: "Mover la posición del logo en la lista",
									children: [/* @__PURE__ */ T.jsx("svg", {
										className: "ui-icon",
										"aria-hidden": "true",
										children: /* @__PURE__ */ T.jsx("use", { href: "#icon-refresh" })
									}), " Mover"]
								}),
								"\n",
								/* @__PURE__ */ T.jsxs("button", {
									type: "button",
									id: "logo-editor-delete",
									className: "btn btn-danger-ghost btn-sm",
									style: {
										flex: "1",
										fontSize: "0.75rem",
										padding: "4px 8px",
										color: "var(--color-destructive)",
										borderColor: "rgba(239, 68, 68, 0.2)"
									},
									children: [/* @__PURE__ */ T.jsx("svg", {
										className: "ui-icon",
										"aria-hidden": "true",
										children: /* @__PURE__ */ T.jsx("use", { href: "#icon-trash" })
									}), " Quitar"]
								}),
								"\n"
							]
						}),
						"\n",
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							className: "popover-control-group",
							style: {
								display: "flex",
								flexDirection: "column",
								gap: "4px"
							},
							children: [
								"\n",
								/* @__PURE__ */ T.jsxs("div", {
									style: {
										display: "flex",
										justifyContent: "space-between",
										fontSize: "0.75rem",
										color: "var(--color-muted-foreground)"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("span", { children: "Ancho:" }),
										"\n",
										/* @__PURE__ */ T.jsx("span", {
											id: "logo-editor-width-val",
											style: {
												fontWeight: "600",
												color: "var(--color-primary)"
											},
											children: "65px"
										}),
										"\n"
									]
								}),
								"\n",
								/* @__PURE__ */ T.jsx("input", {
									type: "range",
									id: "logo-editor-width-slider",
									min: "30",
									max: "200",
									defaultValue: "65",
									style: {
										width: "100%",
										height: "4px",
										borderRadius: "2px",
										accentColor: "var(--color-primary)",
										cursor: "pointer"
									}
								}),
								"\n"
							]
						}),
						"\n",
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: "6px",
								cursor: "pointer"
							},
							children: [
								"\n",
								/* @__PURE__ */ T.jsx("input", {
									type: "checkbox",
									id: "logo-editor-aspect-ratio",
									defaultChecked: !0,
									style: {
										width: "14px",
										height: "14px",
										cursor: "pointer",
										accentColor: "var(--color-primary)"
									}
								}),
								"\n",
								/* @__PURE__ */ T.jsx("label", {
									htmlFor: "logo-editor-aspect-ratio",
									style: {
										fontSize: "0.75rem",
										color: "var(--color-muted-foreground)",
										cursor: "pointer",
										userSelect: "none"
									},
									children: "Mantener proporción (alto auto)"
								}),
								"\n"
							]
						}),
						"\n",
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							id: "logo-editor-height-container",
							className: "popover-control-group hidden",
							style: {
								display: "none",
								flexDirection: "column",
								gap: "4px"
							},
							children: [
								"\n",
								/* @__PURE__ */ T.jsxs("div", {
									style: {
										display: "flex",
										justifyContent: "space-between",
										fontSize: "0.75rem",
										color: "var(--color-muted-foreground)"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("span", { children: "Alto:" }),
										"\n",
										/* @__PURE__ */ T.jsx("span", {
											id: "logo-editor-height-val",
											style: {
												fontWeight: "600",
												color: "var(--color-primary)"
											},
											children: "65px"
										}),
										"\n"
									]
								}),
								"\n",
								/* @__PURE__ */ T.jsx("input", {
									type: "range",
									id: "logo-editor-height-slider",
									min: "30",
									max: "200",
									defaultValue: "65",
									style: {
										width: "100%",
										height: "4px",
										borderRadius: "2px",
										accentColor: "var(--color-primary)",
										cursor: "pointer"
									}
								}),
								"\n"
							]
						}),
						"\n",
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							id: "logo-editor-fit-container",
							className: "popover-control-group hidden",
							style: {
								display: "none",
								flexDirection: "column",
								gap: "4px"
							},
							children: [
								"\n",
								/* @__PURE__ */ T.jsx("span", {
									style: {
										fontSize: "0.75rem",
										color: "var(--color-muted-foreground)"
									},
									children: "Ajuste de imagen:"
								}),
								"\n",
								/* @__PURE__ */ T.jsxs("div", {
									className: "fit-btn-group",
									style: {
										display: "flex",
										gap: "4px"
									},
									children: [
										"\n",
										/* @__PURE__ */ T.jsx("button", {
											type: "button",
											className: "btn btn-ghost btn-xs btn-fit active",
											"data-fit": "contain",
											style: {
												flex: "1",
												fontSize: "0.65rem",
												padding: "2px 4px"
											},
											children: "Ajustar"
										}),
										"\n",
										/* @__PURE__ */ T.jsx("button", {
											type: "button",
											className: "btn btn-ghost btn-xs btn-fit",
											"data-fit": "cover",
											style: {
												flex: "1",
												fontSize: "0.65rem",
												padding: "2px 4px"
											},
											children: "Recortar"
										}),
										"\n",
										/* @__PURE__ */ T.jsx("button", {
											type: "button",
											className: "btn btn-ghost btn-xs btn-fit",
											"data-fit": "fill",
											style: {
												flex: "1",
												fontSize: "0.65rem",
												padding: "2px 4px"
											},
											children: "Estirar"
										}),
										"\n"
									]
								}),
								"\n"
							]
						}),
						"\n",
						"\n",
						/* @__PURE__ */ T.jsxs("div", {
							style: {
								borderTop: "1px solid var(--color-border)",
								paddingTop: "10px",
								marginTop: "2px"
							},
							children: [
								"\n",
								/* @__PURE__ */ T.jsx("button", {
									type: "button",
									id: "logo-editor-reset",
									className: "btn btn-ghost btn-full",
									style: {
										fontSize: "0.75rem",
										padding: "6px 12px",
										height: "auto"
									},
									children: "Restablecer valores"
								}),
								"\n"
							]
						}),
						"\n"
					]
				}),
				"\n"
			]
		}),
		"\n",
		/* @__PURE__ */ T.jsx(yh, {}),
		"\n",
		/* @__PURE__ */ T.jsx(vh, {}),
		"\n",
		"\n",
		/* @__PURE__ */ T.jsxs("div", {
			id: "editor-context-menu",
			className: "editor-context-menu hidden no-print",
			style: {
				position: "absolute",
				display: "none",
				zIndex: "10000"
			},
			children: [
				"\n",
				/* @__PURE__ */ T.jsxs("ul", {
					className: "context-menu-list",
					children: [
						"\n",
						/* @__PURE__ */ T.jsxs("li", {
							id: "menu-item-bold",
							className: "context-menu-item",
							children: [
								/* @__PURE__ */ T.jsx("strong", { children: "Negrita" }),
								" ",
								/* @__PURE__ */ T.jsx("span", {
									className: "shortcut",
									children: "Ctrl+B"
								})
							]
						}),
						"\n",
						/* @__PURE__ */ T.jsxs("li", {
							id: "menu-item-italic",
							className: "context-menu-item",
							children: [
								/* @__PURE__ */ T.jsx("em", { children: "Cursiva" }),
								" ",
								/* @__PURE__ */ T.jsx("span", {
									className: "shortcut",
									children: "Ctrl+I"
								})
							]
						}),
						"\n",
						/* @__PURE__ */ T.jsxs("li", {
							id: "menu-item-underline",
							className: "context-menu-item",
							children: [
								/* @__PURE__ */ T.jsx("span", {
									style: { textDecoration: "underline" },
									children: "Subrayado"
								}),
								" ",
								/* @__PURE__ */ T.jsx("span", {
									className: "shortcut",
									children: "Ctrl+U"
								})
							]
						}),
						"\n",
						/* @__PURE__ */ T.jsx("li", { className: "context-menu-divider" }),
						"\n",
						/* @__PURE__ */ T.jsxs("li", {
							id: "menu-item-cut",
							className: "context-menu-item",
							children: ["Cortar ", /* @__PURE__ */ T.jsx("span", {
								className: "shortcut",
								children: "Ctrl+X"
							})]
						}),
						"\n",
						/* @__PURE__ */ T.jsxs("li", {
							id: "menu-item-copy",
							className: "context-menu-item",
							children: ["Copiar ", /* @__PURE__ */ T.jsx("span", {
								className: "shortcut",
								children: "Ctrl+C"
							})]
						}),
						"\n",
						/* @__PURE__ */ T.jsxs("li", {
							id: "menu-item-paste",
							className: "context-menu-item",
							children: ["Pegar ", /* @__PURE__ */ T.jsx("span", {
								className: "shortcut",
								children: "Ctrl+V"
							})]
						}),
						"\n",
						/* @__PURE__ */ T.jsx("li", { className: "context-menu-divider" }),
						"\n",
						/* @__PURE__ */ T.jsx("li", {
							id: "menu-item-ai-improve",
							className: "context-menu-item",
							children: "Refinar con IA"
						}),
						"\n",
						/* @__PURE__ */ T.jsx("li", {
							id: "menu-item-ai-rubrica",
							className: "context-menu-item",
							children: "Rúbrica con IA"
						}),
						"\n",
						/* @__PURE__ */ T.jsx("li", {
							id: "menu-item-edit-logo",
							className: "context-menu-item hidden",
							children: "Ajustes de Logo"
						}),
						"\n",
						/* @__PURE__ */ T.jsx("li", {
							id: "menu-item-swap-logos",
							className: "context-menu-item hidden",
							children: "Intercambiar Lado"
						}),
						"\n"
					]
				}),
				"\n"
			]
		}),
		"\n"
	] });
}
// react-ui/src/FrontendShell.tsx
var Sh = v.memo(function() {
	return /* @__PURE__ */ T.jsxs(T.Fragment, { children: [
		/* @__PURE__ */ T.jsx("div", { id: "react-preview-root" }),
		/* @__PURE__ */ T.jsx("a", {
			className: "skip-link",
			href: "#session-form",
			children: "Ir al formulario de sesión"
		}),
		/* @__PURE__ */ T.jsx(tm, {}),
		/* @__PURE__ */ T.jsx(Tm, {}),
		/* @__PURE__ */ T.jsx(sh, {}),
		/* @__PURE__ */ T.jsx(ch, {}),
		/* @__PURE__ */ T.jsx(lh, {}),
		/* @__PURE__ */ T.jsx(gh, {}),
		/* @__PURE__ */ T.jsx(xh, {})
	] });
});
// react-ui/src/surfaces/EngineHeader.tsx
function Ch() {
	return /* @__PURE__ */ T.jsxs("header", {
		className: "engine-header",
		children: [/* @__PURE__ */ T.jsxs("a", {
			className: "engine-brand",
			href: "./",
			children: [/* @__PURE__ */ T.jsx("img", {
				src: "assets/favicon.svg",
				alt: "",
				width: "33",
				height: "33"
			}), /* @__PURE__ */ T.jsx("span", { children: "Space Lab" })]
		}), /* @__PURE__ */ T.jsxs("label", {
			className: "engine-theme",
			children: [/* @__PURE__ */ T.jsx("span", { children: "Tema" }), /* @__PURE__ */ T.jsxs("select", {
				id: "theme-preference",
				"aria-label": "Tema de la aplicación",
				children: [
					/* @__PURE__ */ T.jsx("option", {
						value: "system",
						children: "Sistema"
					}),
					/* @__PURE__ */ T.jsx("option", {
						value: "light",
						children: "Claro"
					}),
					/* @__PURE__ */ T.jsx("option", {
						value: "dark",
						children: "Oscuro"
					})
				]
			})]
		})]
	});
}
// react-ui/src/surfaces/Downloads.tsx
var wh = "v1.4.5";
// react-ui/src/runtime.ts
async function Th() {
	let e = window.SpaceLabFrontend;
	if (!window.SpaceLabControllerBoot) throw Error("No se cargó el arranque de la aplicación.");
	await window.SpaceLabControllerBoot.start(), document.querySelectorAll("[data-theme-selector],#theme-preference").forEach((e) => {
		let t = window.SpaceLabTheme;
		t && (e.value = t.getPreference(), e.addEventListener("change", () => t.setPreference(e.value)));
	}), e.ready = !0, window.dispatchEvent(new CustomEvent("spacelab:frontend-ready"));
}
// react-ui/src/main.tsx
function Eh() {
	let e = document.getElementById("react-preview-root");
	if (!e || new URLSearchParams(location.search).get("ui") === "legacy") return;
	[
		"#/app",
		"#/editor",
		"#/sessions/new"
	].includes(location.hash) && (e.innerHTML = "<div class=\"sl-starting\" role=\"status\"><span>Space Lab</span>Preparando tu espacio de trabajo…</div>");
	let t = performance.now();
	function n() {
		let r = window.SpaceLabReactBridge;
		r ? (e.dataset.ready = "true", y.createRoot(e).render(/* @__PURE__ */ T.jsx(Tp, { bridge: r }))) : performance.now() - t > 15e3 ? (e.replaceChildren(), delete document.body.dataset.reactPreview) : window.setTimeout(n, 50);
	}
	n();
}
var eg = document.getElementById("frontend-root"), tg = document.getElementById("standalone-root");
window.SpaceLabFrontend?.mode === "recovery" || (tg ? y.hydrateRoot(tg, tg.dataset.page === "Downloads" ? /* @__PURE__ */ T.jsx(function() {
	return /* @__PURE__ */ T.jsxs(T.Fragment, { children: [
		/* @__PURE__ */ T.jsx(Ch, {}),
		/* @__PURE__ */ T.jsxs("main", {
			className: "engine-main",
			"aria-labelledby": "download-title",
			children: [
				/* @__PURE__ */ T.jsxs("section", {
					className: "engine-card",
					children: [
						/* @__PURE__ */ T.jsxs("p", {
							className: "version",
							children: ["Windows · ", wh]
						}),
						/* @__PURE__ */ T.jsx("h1", {
							id: "download-title",
							children: "Motor de exportación local"
						}),
						/* @__PURE__ */ T.jsx("p", { children: "Exporta sesiones a PDF en A4 y Word editable con sus tablas y fórmulas desde Space Lab." }),
						/* @__PURE__ */ T.jsxs("div", {
							className: "engine-actions",
							children: [/* @__PURE__ */ T.jsxs("a", {
								href: `https://github.com/dppablito4-oss/space-lab-sesiones-educ/releases/download/${wh}/pablitopyhost.exe`,
								className: "btn-download",
								children: [/* @__PURE__ */ T.jsx(ac, {
									size: 19,
									"aria-hidden": "true"
								}), " Descargar para Windows"]
							}), /* @__PURE__ */ T.jsx("a", {
								className: "btn-alternate",
								href: "#instalacion",
								children: "Ver cómo instalar"
							})]
						})
					]
				}),
				/* @__PURE__ */ T.jsxs("section", {
					className: "engine-card",
					id: "instalacion",
					"aria-labelledby": "install-title",
					children: [
						/* @__PURE__ */ T.jsx("h2", {
							id: "install-title",
							children: "Instala y vincula el motor"
						}),
						/* @__PURE__ */ T.jsxs("ol", {
							className: "engine-steps",
							children: [
								/* @__PURE__ */ T.jsxs("li", { children: [
									"Descarga ",
									/* @__PURE__ */ T.jsx("strong", { children: "pablitopyhost.exe" }),
									" y comprueba su hash SHA-256 con el valor publicado abajo."
								] }),
								/* @__PURE__ */ T.jsx("li", { children: "Ejecuta el archivo y mantén abierta la ventana del motor durante la exportación." }),
								/* @__PURE__ */ T.jsxs("li", { children: [
									"Abre el enlace de vinculación que muestra el motor y elige ",
									/* @__PURE__ */ T.jsx("strong", { children: "Vincular con Motor Local" }),
									"."
								] })
							]
						}),
						/* @__PURE__ */ T.jsxs("details", {
							className: "engine-details",
							children: [/* @__PURE__ */ T.jsx("summary", { children: "Si Windows SmartScreen bloquea el archivo" }), /* @__PURE__ */ T.jsxs("p", { children: [
								"Windows puede mostrar una advertencia porque el ejecutable no cuenta con firma digital. Tras verificar la descarga, elige ",
								/* @__PURE__ */ T.jsx("strong", { children: "Más información" }),
								" y luego ",
								/* @__PURE__ */ T.jsx("strong", { children: "Ejecutar de todas formas" }),
								"."
							] })]
						})
					]
				}),
				/* @__PURE__ */ T.jsxs("section", {
					className: "engine-card",
					"aria-labelledby": "checksum-title",
					children: [
						/* @__PURE__ */ T.jsx("h2", {
							id: "checksum-title",
							children: "Verifica la descarga"
						}),
						/* @__PURE__ */ T.jsxs("dl", {
							className: "engine-facts",
							children: [
								/* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsx("dt", { children: "Hash SHA-256" }), /* @__PURE__ */ T.jsx("dd", { children: /* @__PURE__ */ T.jsx("code", { children: "46F3CABDE6A5B58C8F59D5E15E811E33C7D66917DA84D9BA5A53BCD34620BDAB" }) })] }),
								/* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsx("dt", { children: "Publicación" }), /* @__PURE__ */ T.jsx("dd", { children: "24 de octubre de 2026, 02:24 UTC" })] }),
								/* @__PURE__ */ T.jsxs("div", { children: [/* @__PURE__ */ T.jsx("dt", { children: "Tamaño" }), /* @__PURE__ */ T.jsx("dd", { children: "106.536.121 bytes" })] })
							]
						}),
						/* @__PURE__ */ T.jsxs("div", {
							className: "engine-links",
							children: [/* @__PURE__ */ T.jsx("a", {
								href: `https://github.com/dppablito4-oss/space-lab-sesiones-educ/tree/${wh}/backend`,
								children: "Código fuente en GitHub"
							}), /* @__PURE__ */ T.jsx("a", {
								href: "https://github.com/dppablito4-oss/space-lab-sesiones-educ/blob/main/docs/reports/AUDITORIA_SEGURIDAD_MOTOR_LOCAL.md",
								children: "Auditoría técnica"
							})]
						})
					]
				})
			]
		}),
		/* @__PURE__ */ T.jsx(_h, {})
	] });
}, {}) : /* @__PURE__ */ T.jsx(
	// react-ui/src/ConnectionPage.tsx
	function() {
		let [e, t] = v.useState("ready"), [n, r] = v.useState(""), i = v.useRef(""), a = v.useRef(null);
		v.useEffect(() => {
			let e = new URLSearchParams(window.location.hash.replace(/^#/, "")), n = new URLSearchParams(window.location.search);
			return i.current = e.get("token") || n.get("token") || "", (window.location.hash || window.location.search) && window.history.replaceState({}, document.title, window.location.pathname), i.current || (t("error"), r("Falta el token de enlace seguro. Asegúrate de abrir la URL enviada por el ejecutable.")), () => a.current?.abort();
		}, []), v.useEffect(() => {
			if (e !== "connected") return;
			let t = setTimeout(() => {
				window.location.href = "./#/app";
			}, 2200);
			return () => clearTimeout(t);
		}, [e]);
		async function o() {
			if (!i.current || e === "checking") return;
			t("checking"), r(""), a.current?.abort(), a.current = new AbortController();
			let n = a.current.signal;
			try {
				let e, r = {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ token: i.current }),
					signal: n
				};
				try {
					e = await fetch("http://127.0.0.1:8000/verificar-token", r);
				} catch (t) {
					if (n.aborted) throw t;
					e = await fetch("http://localhost:8000/verificar-token", r);
				}
				if (e.status === 401) throw Error("TOKEN_EXPIRED");
				if (!e.ok || (await e.json()).status !== "Connected") throw Error("CONNECTION_FAILED");
				localStorage.setItem("backend_connected", "true"), localStorage.setItem("connection_token", i.current), t("connected");
			} catch (e) {
				if (n.aborted) return;
				t("error"), r(e instanceof Error && e.message === "TOKEN_EXPIRED" ? "El token de enlace está vencido. Abre de nuevo el enlace de vinculación en pablitopyhost.exe." : "No se pudo establecer la conexión segura. Mantén abierto pablitopyhost.exe y permite a este sitio conectarse al motor local antes de reintentar.");
			}
		}
		return /* @__PURE__ */ T.jsxs(T.Fragment, { children: [
			/* @__PURE__ */ T.jsx(Ch, {}),
			/* @__PURE__ */ T.jsx("main", {
				className: "engine-main",
				"aria-labelledby": "title",
				children: /* @__PURE__ */ T.jsxs("section", {
					id: "card",
					className: "engine-card",
					children: [
						/* @__PURE__ */ T.jsx("h1", {
							id: "title",
							children: e === "connected" ? "Motor Enlazado" : "Enlazar motor local"
						}),
						/* @__PURE__ */ T.jsx("p", {
							id: "description",
							children: e === "connected" ? "El motor local está vinculado. El editor se abrirá en unos segundos." : "Mantén abierto el motor de exportación en Windows y vincúlalo con este navegador."
						}),
						/* @__PURE__ */ T.jsx("div", {
							id: "status-message",
							className: "engine-status",
							role: "status",
							children: n
						}),
						/* @__PURE__ */ T.jsxs("div", {
							className: "engine-actions",
							children: [/* @__PURE__ */ T.jsx("button", {
								id: "btn-connect",
								className: "btn-primary",
								type: "button",
								onClick: () => void o(),
								disabled: e === "checking" || e === "connected" || e === "error" && !i.current,
								children: /* @__PURE__ */ T.jsx("span", {
									id: "btn-text",
									children: e === "checking" ? "Comprobando conexión…" : e === "connected" ? "Conexión verificada" : "Vincular con Motor Local"
								})
							}), /* @__PURE__ */ T.jsx("a", {
								className: "btn-alternate",
								href: "descargas_landing.html",
								children: "Descargar motor local"
							})]
						}),
						/* @__PURE__ */ T.jsx("div", {
							className: "engine-links",
							children: /* @__PURE__ */ T.jsx("a", {
								href: "./",
								children: "Volver a Space Lab"
							})
						})
					]
				})
			}),
			/* @__PURE__ */ T.jsx(_h, {})
		] });
	},
	{}
)) : eg ? (window.SpaceLabFrontend = {
	hydrated: !1,
	ready: !1,
	failures: []
}, y.hydrateRoot(eg, /* @__PURE__ */ T.jsx(function({ onReady: e }) {
	return v.useEffect(() => e?.(), [e]), /* @__PURE__ */ T.jsx(Sh, {});
}, { onReady: () => {
	window.SpaceLabFrontend.hydrated = !0, window.SpaceLabReactUI = {
		region: cm,
		sessions: (e) => um.set(e),
		auth: (e) => dm.set(e),
		toast(e, t = "info", n = 3500) {
			let r = ++mm;
			fm.get().length >= 5 && hm(fm.get()[0].id), fm.set([...fm.get(), {
				id: r,
				message: String(e ?? ""),
				type: t
			}]), pm.set(r, setTimeout(() => hm(r), Math.max(0, n)));
		}
	};
	let e = function() {
		let e = window.matchMedia("(prefers-reduced-motion: reduce)"), t, n = (n) => {
			if (e.matches) return;
			let r = n.detail?.view, i = r === "app" ? document.querySelector("#app-view .preview-area") : r === "home" ? document.getElementById("home-main") : r ? document.getElementById(`${r}-view`) : document.querySelector(".sl-main");
			i && !i.classList.contains("hidden") && (t?.cancel(), t = i.animate([{
				opacity: .35,
				transform: "translateY(6px)"
			}, {
				opacity: 1,
				transform: "translateY(0)"
			}], {
				duration: 180,
				easing: "cubic-bezier(.2,.8,.2,1)"
			}));
		};
		return window.addEventListener("spacelab:view-changed", n), window.addEventListener("spacelab:frontend-navigate", n), () => {
			t?.cancel(), window.removeEventListener("spacelab:view-changed", n), window.removeEventListener("spacelab:frontend-navigate", n);
		};
	}(), t = function() {
		let e = new MutationObserver(() => {
			for (let [e, t] of nm) e.isConnected || (t.root.unmount(), nm.delete(e));
		});
		return e.observe(document.body, {
			childList: !0,
			subtree: !0
		}), () => {
			e.disconnect(), nm.forEach((e) => e.root.unmount()), nm.clear();
		};
	}();
	return Th().then(Eh), () => {
		e(), t();
	};
} }), { onRecoverableError(e) {
	window.SpaceLabFrontend.failures.push("hydration"), console.error("Frontend hydration failed", e);
} })) : Eh());
