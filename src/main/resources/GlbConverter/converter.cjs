var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// node_modules/property-graph/dist/index.mjs
var dist_exports = {};
__export(dist_exports, {
  $attributes: () => $attributes,
  $immutableKeys: () => $immutableKeys,
  EventDispatcher: () => EventDispatcher,
  Graph: () => Graph,
  GraphEdge: () => GraphEdge,
  GraphNode: () => GraphNode,
  RefList: () => RefList,
  RefMap: () => RefMap,
  RefSet: () => RefSet
});
var EventDispatcher, GraphEdge, Graph, RefList, RefSet, RefMap, $attributes, $immutableKeys, GraphNode;
var init_dist = __esm({
  "node_modules/property-graph/dist/index.mjs"() {
    EventDispatcher = class {
      _listeners = {};
      addEventListener(type, listener) {
        const listeners = this._listeners;
        if (listeners[type] === void 0) listeners[type] = [];
        if (listeners[type].indexOf(listener) === -1) listeners[type].push(listener);
        return this;
      }
      removeEventListener(type, listener) {
        const listenerArray = this._listeners[type];
        if (listenerArray !== void 0) {
          const index = listenerArray.indexOf(listener);
          if (index !== -1) listenerArray.splice(index, 1);
        }
        return this;
      }
      dispatchEvent(event) {
        const listenerArray = this._listeners[event.type];
        if (listenerArray !== void 0) {
          const array = listenerArray.slice(0);
          for (let i = 0, l = array.length; i < l; i++) array[i].call(this, event);
        }
        return this;
      }
      dispose() {
        for (const key in this._listeners) delete this._listeners[key];
      }
    };
    GraphEdge = class {
      _disposed = false;
      _name;
      _parent;
      _child;
      _attributes;
      constructor(_name, _parent, _child, _attributes = {}) {
        this._name = _name;
        this._parent = _parent;
        this._child = _child;
        this._attributes = _attributes;
        if (!_parent.isOnGraph(_child)) throw new Error("Cannot connect disconnected graphs.");
      }
      /** Name (attribute name from parent {@link GraphNode}). */
      getName() {
        return this._name;
      }
      /** Owner node. */
      getParent() {
        return this._parent;
      }
      /** Resource node. */
      getChild() {
        return this._child;
      }
      /**
      * Sets the child node.
      *
      * @internal Only {@link Graph} implementations may safely call this method directly. Use
      * 	{@link Property.swap} or {@link Graph.swapChild} instead.
      */
      setChild(child) {
        this._child = child;
        return this;
      }
      /** Attributes of the graph node relationship. */
      getAttributes() {
        return this._attributes;
      }
      /** Destroys a (currently intact) edge, updating both the graph and the owner. */
      dispose() {
        if (this._disposed) return;
        this._parent._destroyRef(this);
        this._disposed = true;
      }
      /** Whether this link has been destroyed. */
      isDisposed() {
        return this._disposed;
      }
    };
    Graph = class extends EventDispatcher {
      _emptySet = /* @__PURE__ */ new Set();
      _edges = /* @__PURE__ */ new Set();
      _parentEdges = /* @__PURE__ */ new Map();
      _childEdges = /* @__PURE__ */ new Map();
      /** Returns a list of all parent->child edges on this graph. */
      listEdges() {
        return Array.from(this._edges);
      }
      /** Returns a list of all edges on the graph having the given node as their child. */
      listParentEdges(node) {
        return Array.from(this._childEdges.get(node) || this._emptySet);
      }
      /** Returns a list of parent nodes for the given child node. */
      listParents(node) {
        const parentSet = /* @__PURE__ */ new Set();
        for (const edge of this.listParentEdges(node)) parentSet.add(edge.getParent());
        return Array.from(parentSet);
      }
      /** Returns a list of all edges on the graph having the given node as their parent. */
      listChildEdges(node) {
        return Array.from(this._parentEdges.get(node) || this._emptySet);
      }
      /** Returns a list of child nodes for the given parent node. */
      listChildren(node) {
        const childSet = /* @__PURE__ */ new Set();
        for (const edge of this.listChildEdges(node)) childSet.add(edge.getChild());
        return Array.from(childSet);
      }
      disconnectParents(node, filter) {
        for (const edge of this.listParentEdges(node)) if (!filter || filter(edge.getParent())) edge.dispose();
        return this;
      }
      /**********************************************************************************************
      * Internal.
      */
      /**
      * Creates a {@link GraphEdge} connecting two {@link GraphNode} instances. Edge is returned
      * for the caller to store.
      * @param a Owner
      * @param b Resource
      * @hidden
      * @internal
      */
      _createEdge(name, a, b, attributes) {
        const edge = new GraphEdge(name, a, b, attributes);
        this._edges.add(edge);
        const parent = edge.getParent();
        if (!this._parentEdges.has(parent)) this._parentEdges.set(parent, /* @__PURE__ */ new Set());
        this._parentEdges.get(parent).add(edge);
        const child = edge.getChild();
        if (!this._childEdges.has(child)) this._childEdges.set(child, /* @__PURE__ */ new Set());
        this._childEdges.get(child).add(edge);
        return edge;
      }
      /**
      * Detaches a {@link GraphEdge} from the {@link Graph}. Before calling this
      * method, ensure that the GraphEdge has first been detached from any
      * associated {@link GraphNode} attributes.
      * @hidden
      * @internal
      */
      _destroyEdge(edge) {
        this._edges.delete(edge);
        this._parentEdges.get(edge.getParent()).delete(edge);
        this._childEdges.get(edge.getChild()).delete(edge);
        return this;
      }
    };
    RefList = class {
      list = [];
      constructor(refs) {
        if (refs) for (const ref of refs) this.list.push(ref);
      }
      add(ref) {
        this.list.push(ref);
      }
      remove(ref) {
        const index = this.list.indexOf(ref);
        if (index >= 0) this.list.splice(index, 1);
      }
      removeChild(child) {
        const refs = [];
        for (const ref of this.list) if (ref.getChild() === child) refs.push(ref);
        for (const ref of refs) this.remove(ref);
        return refs;
      }
      listRefsByChild(child) {
        const refs = [];
        for (const ref of this.list) if (ref.getChild() === child) refs.push(ref);
        return refs;
      }
      values() {
        return this.list;
      }
    };
    RefSet = class {
      set = /* @__PURE__ */ new Set();
      map = /* @__PURE__ */ new Map();
      constructor(refs) {
        if (refs) for (const ref of refs) this.add(ref);
      }
      add(ref) {
        const child = ref.getChild();
        this.removeChild(child);
        this.set.add(ref);
        this.map.set(child, ref);
      }
      remove(ref) {
        this.set.delete(ref);
        this.map.delete(ref.getChild());
      }
      removeChild(child) {
        const ref = this.map.get(child) || null;
        if (ref) this.remove(ref);
        return ref;
      }
      getRefByChild(child) {
        return this.map.get(child) || null;
      }
      values() {
        return Array.from(this.set);
      }
    };
    RefMap = class {
      map = {};
      constructor(map) {
        if (map) Object.assign(this.map, map);
      }
      set(key, child) {
        this.map[key] = child;
      }
      delete(key) {
        delete this.map[key];
      }
      get(key) {
        return this.map[key] || null;
      }
      keys() {
        return Object.keys(this.map);
      }
      values() {
        return Object.values(this.map);
      }
    };
    $attributes = /* @__PURE__ */ Symbol("attributes");
    $immutableKeys = /* @__PURE__ */ Symbol("immutableKeys");
    GraphNode = class GraphNode2 extends EventDispatcher {
      _disposed = false;
      /**
      * Internal graph used to search and maintain references.
      * @hidden
      */
      graph;
      /**
      * Attributes (literal values and GraphNode references) associated with this instance. For each
      * GraphNode reference, the attributes stores a {@link GraphEdge}. List and Map references are
      * stored as arrays and dictionaries of edges.
      * @internal
      */
      [$attributes];
      /**
      * Attributes included with `getDefaultAttributes` are considered immutable, and cannot be
      * modifed by `.setRef()`, `.copy()`, or other GraphNode methods. Both the edges and the
      * properties will be disposed with the parent GraphNode.
      *
      * Currently, only single-edge references (getRef/setRef) are supported as immutables.
      *
      * @internal
      */
      [$immutableKeys];
      constructor(graph) {
        super();
        this.graph = graph;
        this[$immutableKeys] = /* @__PURE__ */ new Set();
        this[$attributes] = this._createAttributes();
      }
      /**
      * Returns default attributes for the graph node. Subclasses having any attributes (either
      * literal values or references to other graph nodes) must override this method. Literal
      * attributes should be given their default values, if any. References should generally be
      * initialized as empty (Ref → null, RefList → [], RefMap → {}) and then modified by setters.
      *
      * Any single-edge references (setRef) returned by this method will be considered immutable,
      * to be owned by and disposed with the parent node. Multi-edge references (addRef, removeRef,
      * setRefMap) cannot be returned as default attributes.
      */
      getDefaults() {
        return {};
      }
      /**
      * Constructs and returns an object used to store a graph nodes attributes. Compared to the
      * default Attributes interface, this has two distinctions:
      *
      * 1. Slots for GraphNode<T> objects are replaced with slots for GraphEdge<this, GraphNode<T>>
      * 2. GraphNode<T> objects provided as defaults are considered immutable
      *
      * @internal
      */
      _createAttributes() {
        const defaultAttributes = this.getDefaults();
        const attributes = {};
        for (const key in defaultAttributes) {
          const value = defaultAttributes[key];
          if (value instanceof GraphNode2) {
            const ref = this.graph._createEdge(key, this, value);
            this[$immutableKeys].add(key);
            attributes[key] = ref;
          } else attributes[key] = value;
        }
        return attributes;
      }
      /** @internal Returns true if two nodes are on the same {@link Graph}. */
      isOnGraph(other) {
        return this.graph === other.graph;
      }
      /** Returns true if the node has been permanently removed from the graph. */
      isDisposed() {
        return this._disposed;
      }
      /**
      * Removes both inbound references to and outbound references from this object. At the end
      * of the process the object holds no references, and nothing holds references to it. A
      * disposed object is not reusable.
      */
      dispose() {
        if (this._disposed) return;
        this.graph.listChildEdges(this).forEach((edge) => edge.dispose());
        this.graph.disconnectParents(this);
        this._disposed = true;
        this.dispatchEvent({ type: "dispose" });
      }
      /**
      * Removes all inbound references to this object. At the end of the process the object is
      * considered 'detached': it may hold references to child resources, but nothing holds
      * references to it. A detached object may be re-attached.
      */
      detach() {
        this.graph.disconnectParents(this);
        return this;
      }
      /**
      * Transfers this object's references from the old node to the new one. The old node is fully
      * detached from this parent at the end of the process.
      *
      * @hidden
      */
      swap(prevValue, nextValue) {
        for (const attribute in this[$attributes]) {
          const value = this[$attributes][attribute];
          if (value instanceof GraphEdge) {
            const ref = value;
            if (ref.getChild() === prevValue) this.setRef(attribute, nextValue, ref.getAttributes());
          } else if (value instanceof RefList) for (const ref of value.listRefsByChild(prevValue)) {
            const refAttributes = ref.getAttributes();
            this.removeRef(attribute, prevValue);
            this.addRef(attribute, nextValue, refAttributes);
          }
          else if (value instanceof RefSet) {
            const ref = value.getRefByChild(prevValue);
            if (ref) {
              const refAttributes = ref.getAttributes();
              this.removeRef(attribute, prevValue);
              this.addRef(attribute, nextValue, refAttributes);
            }
          } else if (value instanceof RefMap) for (const key of value.keys()) {
            const ref = value.get(key);
            if (ref.getChild() === prevValue) this.setRefMap(attribute, key, nextValue, ref.getAttributes());
          }
        }
        return this;
      }
      /**********************************************************************************************
      * Literal attributes.
      */
      /** @hidden */
      get(attribute) {
        return this[$attributes][attribute];
      }
      /** @hidden */
      set(attribute, value) {
        this[$attributes][attribute] = value;
        return this.dispatchEvent({
          type: "change",
          attribute
        });
      }
      /**********************************************************************************************
      * Ref: 1:1 graph node references.
      */
      /** @hidden */
      getRef(attribute) {
        const ref = this[$attributes][attribute];
        return ref ? ref.getChild() : null;
      }
      /** @hidden */
      setRef(attribute, value, attributes) {
        if (this[$immutableKeys].has(attribute)) throw new Error(`Cannot overwrite immutable attribute, "${attribute}".`);
        const prevRef = this[$attributes][attribute];
        if (prevRef) prevRef.dispose();
        if (!value) return this;
        const ref = this.graph._createEdge(attribute, this, value, attributes);
        this[$attributes][attribute] = ref;
        return this.dispatchEvent({
          type: "change",
          attribute
        });
      }
      /**********************************************************************************************
      * RefList: 1:many graph node references.
      */
      /** @hidden */
      listRefs(attribute) {
        return this.assertRefList(attribute).values().map((ref) => ref.getChild());
      }
      /** @hidden */
      addRef(attribute, value, attributes) {
        const ref = this.graph._createEdge(attribute, this, value, attributes);
        this.assertRefList(attribute).add(ref);
        return this.dispatchEvent({
          type: "change",
          attribute
        });
      }
      /** @hidden */
      removeRef(attribute, value) {
        const refs = this.assertRefList(attribute);
        if (refs instanceof RefList) for (const ref of refs.listRefsByChild(value)) ref.dispose();
        else {
          const ref = refs.getRefByChild(value);
          if (ref) ref.dispose();
        }
        return this;
      }
      /** @hidden */
      assertRefList(attribute) {
        const refs = this[$attributes][attribute];
        if (refs instanceof RefList || refs instanceof RefSet) return refs;
        throw new Error(`Expected RefList or RefSet for attribute "${attribute}"`);
      }
      /**********************************************************************************************
      * RefMap: Named 1:many (map) graph node references.
      */
      /** @hidden */
      listRefMapKeys(attribute) {
        return this.assertRefMap(attribute).keys();
      }
      /** @hidden */
      listRefMapValues(attribute) {
        return this.assertRefMap(attribute).values().map((ref) => ref.getChild());
      }
      /** @hidden */
      getRefMap(attribute, key) {
        const ref = this.assertRefMap(attribute).get(key);
        return ref ? ref.getChild() : null;
      }
      /** @hidden */
      setRefMap(attribute, key, value, metadata) {
        const refMap = this.assertRefMap(attribute);
        const prevRef = refMap.get(key);
        if (prevRef) prevRef.dispose();
        if (!value) return this;
        metadata = Object.assign(metadata || {}, { key });
        const ref = this.graph._createEdge(attribute, this, value, {
          ...metadata,
          key
        });
        refMap.set(key, ref);
        return this.dispatchEvent({
          type: "change",
          attribute,
          key
        });
      }
      /** @hidden */
      assertRefMap(attribute) {
        const map = this[$attributes][attribute];
        if (map instanceof RefMap) return map;
        throw new Error(`Expected RefMap for attribute "${attribute}"`);
      }
      /**********************************************************************************************
      * Events.
      */
      /**
      * Dispatches an event on the GraphNode, and on the associated
      * Graph. Event types on the graph are prefixed, `"node:[type]"`.
      */
      dispatchEvent(event) {
        super.dispatchEvent({
          ...event,
          target: this
        });
        this.graph.dispatchEvent({
          ...event,
          target: this,
          type: `node:${event.type}`
        });
        return this;
      }
      /**********************************************************************************************
      * Internal.
      */
      /** @hidden */
      _destroyRef(ref) {
        const attribute = ref.getName();
        if (this[$attributes][attribute] === ref) {
          this[$attributes][attribute] = null;
          if (this[$immutableKeys].has(attribute)) ref.getChild().dispose();
        } else if (this[$attributes][attribute] instanceof RefList) this[$attributes][attribute].remove(ref);
        else if (this[$attributes][attribute] instanceof RefSet) this[$attributes][attribute].remove(ref);
        else if (this[$attributes][attribute] instanceof RefMap) {
          const refMap = this[$attributes][attribute];
          for (const key of refMap.keys()) if (refMap.get(key) === ref) refMap.delete(key);
        } else return;
        this.graph._destroyEdge(ref);
        this.dispatchEvent({
          type: "change",
          attribute
        });
      }
    };
  }
});

// node_modules/@gltf-transform/core/dist/index.cjs
var require_dist = __commonJS({
  "node_modules/@gltf-transform/core/dist/index.cjs"(exports2) {
    Object.defineProperty(exports2, Symbol.toStringTag, { value: "Module" });
    var property_graph = (init_dist(), __toCommonJS(dist_exports));
    var VERSION = `v4.5.1`;
    var GLB_BUFFER = "@glb.bin";
    var PropertyType = /* @__PURE__ */ (function(PropertyType2) {
      PropertyType2["ACCESSOR"] = "Accessor";
      PropertyType2["ANIMATION"] = "Animation";
      PropertyType2["ANIMATION_CHANNEL"] = "AnimationChannel";
      PropertyType2["ANIMATION_SAMPLER"] = "AnimationSampler";
      PropertyType2["BUFFER"] = "Buffer";
      PropertyType2["CAMERA"] = "Camera";
      PropertyType2["MATERIAL"] = "Material";
      PropertyType2["MESH"] = "Mesh";
      PropertyType2["PRIMITIVE"] = "Primitive";
      PropertyType2["PRIMITIVE_TARGET"] = "PrimitiveTarget";
      PropertyType2["NODE"] = "Node";
      PropertyType2["ROOT"] = "Root";
      PropertyType2["SCENE"] = "Scene";
      PropertyType2["SKIN"] = "Skin";
      PropertyType2["TEXTURE"] = "Texture";
      PropertyType2["TEXTURE_INFO"] = "TextureInfo";
      return PropertyType2;
    })({});
    var VertexLayout = /* @__PURE__ */ (function(VertexLayout2) {
      VertexLayout2["INTERLEAVED"] = "interleaved";
      VertexLayout2["SEPARATE"] = "separate";
      return VertexLayout2;
    })({});
    var BufferViewUsage$1 = /* @__PURE__ */ (function(BufferViewUsage2) {
      BufferViewUsage2["ARRAY_BUFFER"] = "ARRAY_BUFFER";
      BufferViewUsage2["ELEMENT_ARRAY_BUFFER"] = "ELEMENT_ARRAY_BUFFER";
      BufferViewUsage2["INVERSE_BIND_MATRICES"] = "INVERSE_BIND_MATRICES";
      BufferViewUsage2["OTHER"] = "OTHER";
      BufferViewUsage2["SPARSE"] = "SPARSE";
      return BufferViewUsage2;
    })({});
    var TextureChannel = /* @__PURE__ */ (function(TextureChannel2) {
      TextureChannel2[TextureChannel2["R"] = 4096] = "R";
      TextureChannel2[TextureChannel2["G"] = 256] = "G";
      TextureChannel2[TextureChannel2["B"] = 16] = "B";
      TextureChannel2[TextureChannel2["A"] = 1] = "A";
      return TextureChannel2;
    })({});
    var Format = /* @__PURE__ */ (function(Format2) {
      Format2["GLTF"] = "GLTF";
      Format2["GLB"] = "GLB";
      return Format2;
    })({});
    var UnsupportedArray = class extends Float32Array {
      constructor() {
        super();
        throw new Error("Unsupported typed array instantiation.");
      }
    };
    var ComponentTypeToTypedArray = {
      "5120": Int8Array,
      "5121": Uint8Array,
      "5122": Int16Array,
      "5123": Uint16Array,
      "5125": Uint32Array,
      "5131": typeof Float16Array !== "undefined" ? Float16Array : UnsupportedArray,
      "5126": Float32Array,
      "5130": Float64Array
    };
    var BufferUtils = class {
      /** Creates a byte array from a Data URI. */
      static createBufferFromDataURI(dataURI) {
        if (typeof Buffer === "undefined") {
          const byteString = atob(dataURI.split(",")[1]);
          const ia = new Uint8Array(byteString.length);
          for (let i = 0; i < byteString.length; i++) ia[i] = byteString.charCodeAt(i);
          return ia;
        } else {
          const data = dataURI.split(",")[1];
          const isBase64 = dataURI.indexOf("base64") >= 0;
          return Buffer.from(data, isBase64 ? "base64" : "utf8");
        }
      }
      /** Encodes text to a byte array. */
      static encodeText(text) {
        return new TextEncoder().encode(text);
      }
      /** Decodes a byte array to text. */
      static decodeText(array) {
        return new TextDecoder().decode(array);
      }
      /**
      * Concatenates N byte arrays.
      */
      static concat(arrays) {
        let totalByteLength = 0;
        for (const array of arrays) totalByteLength += array.byteLength;
        const result = new Uint8Array(totalByteLength);
        let byteOffset = 0;
        for (const array of arrays) {
          result.set(array, byteOffset);
          byteOffset += array.byteLength;
        }
        return result;
      }
      /**
      * Pads a Uint8Array to the next 4-byte boundary.
      *
      * Reference: [glTF → Data Alignment](https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#data-alignment)
      */
      static pad(srcArray, paddingByte = 0) {
        const paddedLength = this.padNumber(srcArray.byteLength);
        if (paddedLength === srcArray.byteLength) return srcArray;
        const dstArray = new Uint8Array(paddedLength);
        dstArray.set(srcArray);
        if (paddingByte !== 0) for (let i = srcArray.byteLength; i < paddedLength; i++) dstArray[i] = paddingByte;
        return dstArray;
      }
      /** Pads a number to 4-byte boundaries. */
      static padNumber(v) {
        return Math.ceil(v / 4) * 4;
      }
      /** Returns true if given byte array instances are equal. */
      static equals(a, b) {
        if (a === b) return true;
        if (a.byteLength !== b.byteLength) return false;
        let i = a.byteLength;
        while (i--) if (a[i] !== b[i]) return false;
        return true;
      }
      /**
      * Returns a Uint8Array view of a typed array, with the same underlying ArrayBuffer.
      *
      * A shorthand for:
      *
      * ```js
      * const buffer = new Uint8Array(
      * 	array.buffer,
      * 	array.byteOffset + byteOffset,
      * 	Math.min(array.byteLength, byteLength)
      * );
      * ```
      *
      */
      static toView(a, byteOffset = 0, byteLength = Infinity) {
        return new Uint8Array(a.buffer, a.byteOffset + byteOffset, Math.min(a.byteLength, byteLength));
      }
      static assertView(view) {
        if (view && !ArrayBuffer.isView(view)) throw new Error(`Method requires Uint8Array parameter; received "${typeof view}".`);
        return view;
      }
    };
    var ColorUtils = class {
      /**
      * Converts sRGB hexadecimal to linear components.
      * @typeParam T vec3 or vec4 linear components.
      */
      static hexToFactor(hex, target) {
        hex = Math.floor(hex);
        const _target = target;
        _target[0] = (hex >> 16 & 255) / 255;
        _target[1] = (hex >> 8 & 255) / 255;
        _target[2] = (hex & 255) / 255;
        return this.convertSRGBToLinear(target, target);
      }
      /**
      * Converts linear components to sRGB hexadecimal.
      * @typeParam T vec3 or vec4 linear components.
      */
      static factorToHex(factor) {
        const target = [...factor];
        const [r, g, b] = this.convertLinearToSRGB(factor, target);
        return r * 255 << 16 ^ g * 255 << 8 ^ b * 255 << 0;
      }
      /**
      * Converts sRGB components to linear components.
      * @typeParam T vec3 or vec4 linear components.
      */
      static convertSRGBToLinear(source, target) {
        const _source = source;
        const _target = target;
        for (let i = 0; i < 3; i++) _target[i] = _source[i] < 0.04045 ? _source[i] * 0.0773993808 : Math.pow(_source[i] * 0.9478672986 + 0.0521327014, 2.4);
        return target;
      }
      /**
      * Converts linear components to sRGB components.
      * @typeParam T vec3 or vec4 linear components.
      */
      static convertLinearToSRGB(source, target) {
        const _source = source;
        const _target = target;
        for (let i = 0; i < 3; i++) _target[i] = _source[i] < 31308e-7 ? _source[i] * 12.92 : 1.055 * Math.pow(_source[i], 0.41666) - 0.055;
        return target;
      }
    };
    var JPEGImageUtils = class {
      match(array) {
        return array.length >= 3 && array[0] === 255 && array[1] === 216 && array[2] === 255;
      }
      getSize(array) {
        let view = new DataView(array.buffer, array.byteOffset + 4);
        let i, next;
        while (view.byteLength) {
          i = view.getUint16(0, false);
          validateJPEGBuffer(view, i);
          next = view.getUint8(i + 1);
          if (next === 192 || next === 193 || next === 194) return [view.getUint16(i + 7, false), view.getUint16(i + 5, false)];
          view = new DataView(array.buffer, view.byteOffset + i + 2);
        }
        throw new TypeError("Invalid JPG, no size found");
      }
      getChannels(_buffer) {
        return 3;
      }
    };
    var PNGImageUtils = class PNGImageUtils2 {
      static PNG_FRIED_CHUNK_NAME = "CgBI";
      match(array) {
        return array.length >= 8 && array[0] === 137 && array[1] === 80 && array[2] === 78 && array[3] === 71 && array[4] === 13 && array[5] === 10 && array[6] === 26 && array[7] === 10;
      }
      getSize(array) {
        const view = new DataView(array.buffer, array.byteOffset);
        if (BufferUtils.decodeText(array.slice(12, 16)) === PNGImageUtils2.PNG_FRIED_CHUNK_NAME) return [view.getUint32(32, false), view.getUint32(36, false)];
        return [view.getUint32(16, false), view.getUint32(20, false)];
      }
      getChannels(_buffer) {
        return 4;
      }
    };
    var ImageUtils = class {
      static impls = {
        "image/jpeg": new JPEGImageUtils(),
        "image/png": new PNGImageUtils()
      };
      /** Registers support for a new image format; useful for certain extensions. */
      static registerFormat(mimeType, impl) {
        this.impls[mimeType] = impl;
      }
      /**
      * Returns detected MIME type of the given image buffer. Note that for image
      * formats with support provided by extensions, the extension must be
      * registered with an I/O class before it can be detected by ImageUtils.
      */
      static getMimeType(buffer) {
        for (const mimeType in this.impls) if (this.impls[mimeType].match(buffer)) return mimeType;
        return null;
      }
      /** Returns the dimensions of the image. */
      static getSize(buffer, mimeType) {
        if (!this.impls[mimeType]) return null;
        return this.impls[mimeType].getSize(buffer);
      }
      /**
      * Returns a conservative estimate of the number of channels in the image. For some image
      * formats, the method may return 4 indicating the possibility of an alpha channel, without
      * the ability to guarantee that an alpha channel is present.
      */
      static getChannels(buffer, mimeType) {
        if (!this.impls[mimeType]) return null;
        return this.impls[mimeType].getChannels(buffer);
      }
      /** Returns a conservative estimate of the GPU memory required by this image. */
      static getVRAMByteLength(buffer, mimeType) {
        if (!this.impls[mimeType]) return null;
        if (this.impls[mimeType].getVRAMByteLength) return this.impls[mimeType].getVRAMByteLength(buffer);
        let uncompressedBytes = 0;
        const channels = 4;
        const resolution = this.getSize(buffer, mimeType);
        if (!resolution) return null;
        while (resolution[0] > 1 || resolution[1] > 1) {
          uncompressedBytes += resolution[0] * resolution[1] * channels;
          resolution[0] = Math.max(Math.floor(resolution[0] / 2), 1);
          resolution[1] = Math.max(Math.floor(resolution[1] / 2), 1);
        }
        uncompressedBytes += 4;
        return uncompressedBytes;
      }
      /** Returns the preferred file extension for the given MIME type. */
      static mimeTypeToExtension(mimeType) {
        if (mimeType === "image/jpeg") return "jpg";
        return mimeType.split("/").pop();
      }
      /** Returns the MIME type for the given file extension. */
      static extensionToMimeType(extension) {
        if (extension === "jpg") return "image/jpeg";
        if (!extension) return "";
        return `image/${extension}`;
      }
    };
    function validateJPEGBuffer(view, i) {
      if (i > view.byteLength) throw new TypeError("Corrupt JPG, exceeded buffer limits");
      if (view.getUint8(i) !== 255) throw new TypeError("Invalid JPG, marker table corrupted");
      return view;
    }
    var FileUtils = class {
      /**
      * Extracts the basename from a file path, e.g. "folder/model.glb" -> "model".
      * See: {@link HTTPUtils.basename}
      */
      static basename(uri) {
        const fileName = uri.split(/[\\/]/).pop();
        return fileName.substring(0, fileName.lastIndexOf("."));
      }
      /**
      * Extracts the extension from a file path, e.g. "folder/model.glb" -> "glb".
      * See: {@link HTTPUtils.extension}
      */
      static extension(uri) {
        if (uri.startsWith("data:image/")) {
          const mimeType = uri.match(/data:(image\/\w+)/)[1];
          return ImageUtils.mimeTypeToExtension(mimeType);
        } else if (uri.startsWith("data:model/gltf+json")) return "gltf";
        else if (uri.startsWith("data:model/gltf-binary")) return "glb";
        else if (uri.startsWith("data:application/")) return "bin";
        return uri.split(/[\\/]/).pop().split(/[.]/).pop();
      }
    };
    var ARRAY_TYPE = typeof Float32Array !== "undefined" ? Float32Array : Array;
    Math.PI / 180;
    180 / Math.PI;
    function create() {
      var out = new ARRAY_TYPE(3);
      if (ARRAY_TYPE != Float32Array) {
        out[0] = 0;
        out[1] = 0;
        out[2] = 0;
      }
      return out;
    }
    function length(a) {
      var x = a[0];
      var y = a[1];
      var z = a[2];
      return Math.sqrt(x * x + y * y + z * z);
    }
    function transformMat4(out, a, m) {
      var x = a[0], y = a[1], z = a[2];
      var w = m[3] * x + m[7] * y + m[11] * z + m[15];
      w = w || 1;
      out[0] = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w;
      out[1] = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w;
      out[2] = (m[2] * x + m[6] * y + m[10] * z + m[14]) / w;
      return out;
    }
    (function() {
      var vec = create();
      return function(a, stride, offset, count, fn, arg) {
        var i, l;
        if (!stride) stride = 3;
        if (!offset) offset = 0;
        if (count) l = Math.min(count * stride + offset, a.length);
        else l = a.length;
        for (i = offset; i < l; i += stride) {
          vec[0] = a[i];
          vec[1] = a[i + 1];
          vec[2] = a[i + 2];
          fn(vec, vec, arg);
          a[i] = vec[0];
          a[i + 1] = vec[1];
          a[i + 2] = vec[2];
        }
        return a;
      };
    })();
    function getBounds(node) {
      const resultBounds = createBounds();
      const parents = node.propertyType === "Node" ? [node] : node.listChildren();
      for (const parent of parents) parent.traverse((node2) => {
        const mesh = node2.getMesh();
        if (!mesh) return;
        const meshBounds = getMeshBounds(mesh, node2.getWorldMatrix());
        if (meshBounds.min.every(isFinite) && meshBounds.max.every(isFinite)) {
          expandBounds(meshBounds.min, resultBounds);
          expandBounds(meshBounds.max, resultBounds);
        }
      });
      return resultBounds;
    }
    function getMeshBounds(mesh, worldMatrix) {
      const meshBounds = createBounds();
      for (const prim of mesh.listPrimitives()) {
        const position = prim.getAttribute("POSITION");
        const indices = prim.getIndices();
        if (!position) continue;
        let localPos = [
          0,
          0,
          0
        ];
        let worldPos = [
          0,
          0,
          0
        ];
        for (let i = 0, il = indices ? indices.getCount() : position.getCount(); i < il; i++) {
          const index = indices ? indices.getScalar(i) : i;
          localPos = position.getElement(index, localPos);
          worldPos = transformMat4(worldPos, localPos, worldMatrix);
          expandBounds(worldPos, meshBounds);
        }
      }
      return meshBounds;
    }
    function expandBounds(point, target) {
      for (let i = 0; i < 3; i++) {
        target.min[i] = Math.min(point[i], target.min[i]);
        target.max[i] = Math.max(point[i], target.max[i]);
      }
    }
    function createBounds() {
      return {
        min: [
          Infinity,
          Infinity,
          Infinity
        ],
        max: [
          -Infinity,
          -Infinity,
          -Infinity
        ]
      };
    }
    var NULL_DOMAIN = "https://null.example";
    var HTTPUtils = class {
      static DEFAULT_INIT = {};
      static PROTOCOL_REGEXP = /^[a-zA-Z]+:\/\//;
      static dirname(path) {
        const index = path.lastIndexOf("/");
        if (index === -1) return "./";
        return path.substring(0, index + 1);
      }
      /**
      * Extracts the basename from a URL, e.g. "folder/model.glb" -> "model".
      * See: {@link FileUtils.basename}
      */
      static basename(uri) {
        return FileUtils.basename(new URL(uri, NULL_DOMAIN).pathname);
      }
      /**
      * Extracts the extension from a URL, e.g. "folder/model.glb" -> "glb".
      * See: {@link FileUtils.extension}
      */
      static extension(uri) {
        return FileUtils.extension(new URL(uri, NULL_DOMAIN).pathname);
      }
      static resolve(base, path) {
        if (!this.isRelativePath(path)) return path;
        const stack = base.split("/");
        const parts = path.split("/");
        stack.pop();
        for (let i = 0; i < parts.length; i++) {
          if (parts[i] === ".") continue;
          if (parts[i] === "..") stack.pop();
          else stack.push(parts[i]);
        }
        return stack.join("/");
      }
      /**
      * Returns true for URLs containing a protocol, and false for both
      * absolute and relative paths.
      */
      static isAbsoluteURL(path) {
        return this.PROTOCOL_REGEXP.test(path);
      }
      /**
      * Returns true for paths that are declared relative to some unknown base
      * path. For example, "foo/bar/" is relative both "/foo/bar/" is not.
      */
      static isRelativePath(path) {
        return !/^(?:[a-zA-Z]+:)?\//.test(path);
      }
    };
    function isObject(o) {
      return Object.prototype.toString.call(o) === "[object Object]";
    }
    function isPlainObject(o) {
      if (isObject(o) === false) return false;
      const ctor = o.constructor;
      if (ctor === void 0) return true;
      const prot = ctor.prototype;
      if (isObject(prot) === false) return false;
      if (Object.hasOwn(prot, "isPrototypeOf") === false) return false;
      return true;
    }
    var Verbosity = /* @__PURE__ */ (function(Verbosity2) {
      Verbosity2[Verbosity2["SILENT"] = 4] = "SILENT";
      Verbosity2[Verbosity2["ERROR"] = 3] = "ERROR";
      Verbosity2[Verbosity2["WARN"] = 2] = "WARN";
      Verbosity2[Verbosity2["INFO"] = 1] = "INFO";
      Verbosity2[Verbosity2["DEBUG"] = 0] = "DEBUG";
      return Verbosity2;
    })({});
    var Logger = class Logger2 {
      verbosity;
      /** Logger verbosity thresholds. */
      static Verbosity = Verbosity;
      /** Default logger instance. */
      static DEFAULT_INSTANCE = new Logger2(1);
      /** Constructs a new Logger instance. */
      constructor(verbosity) {
        this.verbosity = verbosity;
      }
      /** Logs an event at level {@link Logger.Verbosity.DEBUG}. */
      debug(text) {
        if (this.verbosity <= 0) console.debug(text);
      }
      /** Logs an event at level {@link Logger.Verbosity.INFO}. */
      info(text) {
        if (this.verbosity <= 1) console.info(text);
      }
      /** Logs an event at level {@link Logger.Verbosity.WARN}. */
      warn(text) {
        if (this.verbosity <= 2) console.warn(text);
      }
      /** Logs an event at level {@link Logger.Verbosity.ERROR}. */
      error(text) {
        if (this.verbosity <= 3) console.error(text);
      }
    };
    function determinant(a) {
      var a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
      var a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
      var a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
      var a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
      var b0 = a00 * a11 - a01 * a10;
      var b1 = a00 * a12 - a02 * a10;
      var b2 = a01 * a12 - a02 * a11;
      var b3 = a20 * a31 - a21 * a30;
      var b4 = a20 * a32 - a22 * a30;
      var b5 = a21 * a32 - a22 * a31;
      var b6 = a00 * b5 - a01 * b4 + a02 * b3;
      var b7 = a10 * b5 - a11 * b4 + a12 * b3;
      var b8 = a20 * b2 - a21 * b1 + a22 * b0;
      var b9 = a30 * b2 - a31 * b1 + a32 * b0;
      return a13 * b6 - a03 * b7 + a33 * b8 - a23 * b9;
    }
    function multiply(out, a, b) {
      var a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
      var a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
      var a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
      var a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
      var b0 = b[0], b1 = b[1], b2 = b[2], b3 = b[3];
      out[0] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
      out[1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
      out[2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
      out[3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
      b0 = b[4];
      b1 = b[5];
      b2 = b[6];
      b3 = b[7];
      out[4] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
      out[5] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
      out[6] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
      out[7] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
      b0 = b[8];
      b1 = b[9];
      b2 = b[10];
      b3 = b[11];
      out[8] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
      out[9] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
      out[10] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
      out[11] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
      b0 = b[12];
      b1 = b[13];
      b2 = b[14];
      b3 = b[15];
      out[12] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
      out[13] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
      out[14] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
      out[15] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
      return out;
    }
    function getScaling(out, mat) {
      var m11 = mat[0];
      var m12 = mat[1];
      var m13 = mat[2];
      var m21 = mat[4];
      var m22 = mat[5];
      var m23 = mat[6];
      var m31 = mat[8];
      var m32 = mat[9];
      var m33 = mat[10];
      out[0] = Math.sqrt(m11 * m11 + m12 * m12 + m13 * m13);
      out[1] = Math.sqrt(m21 * m21 + m22 * m22 + m23 * m23);
      out[2] = Math.sqrt(m31 * m31 + m32 * m32 + m33 * m33);
      return out;
    }
    function getRotation(out, mat) {
      var scaling = new ARRAY_TYPE(3);
      getScaling(scaling, mat);
      var is1 = 1 / scaling[0];
      var is2 = 1 / scaling[1];
      var is3 = 1 / scaling[2];
      var sm11 = mat[0] * is1;
      var sm12 = mat[1] * is2;
      var sm13 = mat[2] * is3;
      var sm21 = mat[4] * is1;
      var sm22 = mat[5] * is2;
      var sm23 = mat[6] * is3;
      var sm31 = mat[8] * is1;
      var sm32 = mat[9] * is2;
      var sm33 = mat[10] * is3;
      var trace = sm11 + sm22 + sm33;
      var S = 0;
      if (trace > 0) {
        S = Math.sqrt(trace + 1) * 2;
        out[3] = 0.25 * S;
        out[0] = (sm23 - sm32) / S;
        out[1] = (sm31 - sm13) / S;
        out[2] = (sm12 - sm21) / S;
      } else if (sm11 > sm22 && sm11 > sm33) {
        S = Math.sqrt(1 + sm11 - sm22 - sm33) * 2;
        out[3] = (sm23 - sm32) / S;
        out[0] = 0.25 * S;
        out[1] = (sm12 + sm21) / S;
        out[2] = (sm31 + sm13) / S;
      } else if (sm22 > sm33) {
        S = Math.sqrt(1 + sm22 - sm11 - sm33) * 2;
        out[3] = (sm31 - sm13) / S;
        out[0] = (sm12 + sm21) / S;
        out[1] = 0.25 * S;
        out[2] = (sm23 + sm32) / S;
      } else {
        S = Math.sqrt(1 + sm33 - sm11 - sm22) * 2;
        out[3] = (sm12 - sm21) / S;
        out[0] = (sm31 + sm13) / S;
        out[1] = (sm23 + sm32) / S;
        out[2] = 0.25 * S;
      }
      return out;
    }
    var MathUtils2 = class MathUtils3 {
      static identity(v) {
        return v;
      }
      static eq(a, b, tolerance = 1e-5) {
        if (a.length !== b.length) return false;
        for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > tolerance) return false;
        return true;
      }
      static clamp(value, min, max) {
        if (value < min) return min;
        if (value > max) return max;
        return value;
      }
      static decodeNormalizedInt(i, componentType) {
        switch (componentType) {
          case 5126:
            return i;
          case 5123:
            return i / 65535;
          case 5121:
            return i / 255;
          case 5122:
            return Math.max(i / 32767, -1);
          case 5120:
            return Math.max(i / 127, -1);
          default:
            throw new Error("Invalid component type.");
        }
      }
      static encodeNormalizedInt(f, componentType) {
        switch (componentType) {
          case 5126:
            return f;
          case 5123:
            return Math.round(MathUtils3.clamp(f, 0, 1) * 65535);
          case 5121:
            return Math.round(MathUtils3.clamp(f, 0, 1) * 255);
          case 5122:
            return Math.round(MathUtils3.clamp(f, -1, 1) * 32767);
          case 5120:
            return Math.round(MathUtils3.clamp(f, -1, 1) * 127);
          default:
            throw new Error("Invalid component type.");
        }
      }
      /**
      * Decompose a mat4 to TRS properties.
      *
      * Equivalent to the Matrix4 decompose() method in three.js, and intentionally not using the
      * gl-matrix version. See: https://github.com/toji/gl-matrix/issues/408
      *
      * @param srcMat Matrix element, to be decomposed to TRS properties.
      * @param dstTranslation Translation element, to be overwritten.
      * @param dstRotation Rotation element, to be overwritten.
      * @param dstScale Scale element, to be overwritten.
      */
      static decompose(srcMat, dstTranslation, dstRotation, dstScale) {
        let sx = length([
          srcMat[0],
          srcMat[1],
          srcMat[2]
        ]);
        const sy = length([
          srcMat[4],
          srcMat[5],
          srcMat[6]
        ]);
        const sz = length([
          srcMat[8],
          srcMat[9],
          srcMat[10]
        ]);
        if (determinant(srcMat) < 0) sx = -sx;
        dstTranslation[0] = srcMat[12];
        dstTranslation[1] = srcMat[13];
        dstTranslation[2] = srcMat[14];
        const _m1 = srcMat.slice();
        const invSX = 1 / sx;
        const invSY = 1 / sy;
        const invSZ = 1 / sz;
        _m1[0] *= invSX;
        _m1[1] *= invSX;
        _m1[2] *= invSX;
        _m1[4] *= invSY;
        _m1[5] *= invSY;
        _m1[6] *= invSY;
        _m1[8] *= invSZ;
        _m1[9] *= invSZ;
        _m1[10] *= invSZ;
        getRotation(dstRotation, _m1);
        dstScale[0] = sx;
        dstScale[1] = sy;
        dstScale[2] = sz;
      }
      /**
      * Compose TRS properties to a mat4.
      *
      * Equivalent to the Matrix4 compose() method in three.js, and intentionally not using the
      * gl-matrix version. See: https://github.com/toji/gl-matrix/issues/408
      *
      * @param srcTranslation Translation element of matrix.
      * @param srcRotation Rotation element of matrix.
      * @param srcScale Scale element of matrix.
      * @param dstMat Matrix element, to be modified and returned.
      * @returns dstMat, overwritten to mat4 equivalent of given TRS properties.
      */
      static compose(srcTranslation, srcRotation, srcScale, dstMat) {
        const te = dstMat;
        const x = srcRotation[0], y = srcRotation[1], z = srcRotation[2], w = srcRotation[3];
        const x2 = x + x, y2 = y + y, z2 = z + z;
        const xx = x * x2, xy = x * y2, xz = x * z2;
        const yy = y * y2, yz = y * z2, zz = z * z2;
        const wx = w * x2, wy = w * y2, wz = w * z2;
        const sx = srcScale[0], sy = srcScale[1], sz = srcScale[2];
        te[0] = (1 - (yy + zz)) * sx;
        te[1] = (xy + wz) * sx;
        te[2] = (xz - wy) * sx;
        te[3] = 0;
        te[4] = (xy - wz) * sy;
        te[5] = (1 - (xx + zz)) * sy;
        te[6] = (yz + wx) * sy;
        te[7] = 0;
        te[8] = (xz + wy) * sz;
        te[9] = (yz - wx) * sz;
        te[10] = (1 - (xx + yy)) * sz;
        te[11] = 0;
        te[12] = srcTranslation[0];
        te[13] = srcTranslation[1];
        te[14] = srcTranslation[2];
        te[15] = 1;
        return te;
      }
    };
    function equalsRef(refA, refB) {
      if (!!refA !== !!refB) return false;
      const a = refA.getChild();
      const b = refB.getChild();
      return a === b || a.equals(b);
    }
    function equalsRefSet(refSetA, refSetB) {
      if (!!refSetA !== !!refSetB) return false;
      const refValuesA = refSetA.values();
      const refValuesB = refSetB.values();
      if (refValuesA.length !== refValuesB.length) return false;
      for (let i = 0; i < refValuesA.length; i++) {
        const a = refValuesA[i];
        const b = refValuesB[i];
        if (a.getChild() === b.getChild()) continue;
        if (!a.getChild().equals(b.getChild())) return false;
      }
      return true;
    }
    function equalsRefMap(refMapA, refMapB) {
      if (!!refMapA !== !!refMapB) return false;
      const keysA = refMapA.keys();
      const keysB = refMapB.keys();
      if (keysA.length !== keysB.length) return false;
      for (const key of keysA) {
        const refA = refMapA.get(key);
        const refB = refMapB.get(key);
        if (!!refA !== !!refB) return false;
        const a = refA.getChild();
        const b = refB.getChild();
        if (a === b) continue;
        if (!a.equals(b)) return false;
      }
      return true;
    }
    function equalsArray(a, b) {
      if (a === b) return true;
      if (!!a !== !!b || !a || !b) return false;
      if (a.length !== b.length) return false;
      for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
      return true;
    }
    function equalsObject(_a, _b) {
      if (_a === _b) return true;
      if (!!_a !== !!_b) return false;
      if (!isPlainObject(_a) || !isPlainObject(_b)) return _a === _b;
      const a = _a;
      const b = _b;
      let numKeysA = 0;
      let numKeysB = 0;
      let key;
      for (key in a) numKeysA++;
      for (key in b) numKeysB++;
      if (numKeysA !== numKeysB) return false;
      for (key in a) {
        const valueA = a[key];
        const valueB = b[key];
        if (isArray(valueA) && isArray(valueB)) {
          if (!equalsArray(valueA, valueB)) return false;
        } else if (isPlainObject(valueA) && isPlainObject(valueB)) {
          if (!equalsObject(valueA, valueB)) return false;
        } else if (valueA !== valueB) return false;
      }
      return true;
    }
    function isArray(value) {
      return Array.isArray(value) || ArrayBuffer.isView(value);
    }
    var ALPHABET = "23456789abdegjkmnpqrvwxyzABDEGJKMNPQRVWXYZ";
    var UNIQUE_RETRIES = 999;
    var ID_LENGTH = 6;
    var previousIDs = /* @__PURE__ */ new Set();
    var generateOne = function() {
      let rtn = "";
      for (let i = 0; i < ID_LENGTH; i++) rtn += ALPHABET.charAt(Math.floor(Math.random() * 42));
      return rtn;
    };
    var uuid = function() {
      for (let retries = 0; retries < UNIQUE_RETRIES; retries++) {
        const id = generateOne();
        if (!previousIDs.has(id)) {
          previousIDs.add(id);
          return id;
        }
      }
      return "";
    };
    var COPY_IDENTITY = (t) => t;
    var EMPTY_SET = /* @__PURE__ */ new Set();
    var Property = class extends property_graph.GraphNode {
      /** @hidden */
      constructor(graph, name = "") {
        super(graph);
        this[property_graph.$attributes]["name"] = name;
        this.init();
        this.dispatchEvent({ type: "create" });
      }
      /**
      * Returns the Graph associated with this Property. For internal use.
      * @hidden
      * @experimental
      */
      getGraph() {
        return this.graph;
      }
      /**
      * Returns default attributes for the property. Empty lists and maps should be initialized
      * to empty arrays and objects. Always invoke `super.getDefaults()` and extend the result.
      */
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          name: "",
          extras: {}
        });
      }
      /** @hidden */
      set(attribute, value) {
        if (Array.isArray(value)) value = value.slice();
        return super.set(attribute, value);
      }
      /**********************************************************************************************
      * Name.
      */
      /**
      * Returns the name of this property. While names are not required to be unique, this is
      * encouraged, and non-unique names will be overwritten in some tools. For custom data about
      * a property, prefer to use Extras.
      */
      getName() {
        return this.get("name");
      }
      /**
      * Sets the name of this property. While names are not required to be unique, this is
      * encouraged, and non-unique names will be overwritten in some tools. For custom data about
      * a property, prefer to use Extras.
      */
      setName(name) {
        return this.set("name", name);
      }
      /**********************************************************************************************
      * Extras.
      */
      /**
      * Returns a reference to the Extras object, containing application-specific data for this
      * Property. Extras should be an Object, not a primitive value, for best portability.
      */
      getExtras() {
        return this.get("extras");
      }
      /**
      * Updates the Extras object, containing application-specific data for this Property. Extras
      * should be an Object, not a primitive value, for best portability.
      */
      setExtras(extras) {
        return this.set("extras", extras);
      }
      /**********************************************************************************************
      * Graph state.
      */
      /**
      * Makes a copy of this property, with the same resources (by reference) as the original.
      */
      clone() {
        const PropertyClass = this.constructor;
        return new PropertyClass(this.graph).copy(this, COPY_IDENTITY);
      }
      /**
      * Copies all data from another property to this one. Child properties are copied by reference,
      * unless a 'resolve' function is given to override that.
      * @param other Property to copy references from.
      * @param resolve Function to resolve each Property being transferred. Default is identity.
      */
      copy(other, resolve = COPY_IDENTITY) {
        for (const key in this[property_graph.$attributes]) {
          const value = this[property_graph.$attributes][key];
          if (value instanceof property_graph.GraphEdge) {
            if (!this[property_graph.$immutableKeys].has(key)) value.dispose();
          } else if (value instanceof property_graph.RefList || value instanceof property_graph.RefSet) for (const ref of value.values()) ref.dispose();
          else if (value instanceof property_graph.RefMap) for (const ref of value.values()) ref.dispose();
        }
        for (const key in other[property_graph.$attributes]) {
          const thisValue = this[property_graph.$attributes][key];
          const otherValue = other[property_graph.$attributes][key];
          if (otherValue instanceof property_graph.GraphEdge) {
            if (this[property_graph.$immutableKeys].has(key)) thisValue.getChild().copy(resolve(otherValue.getChild()), resolve);
            else this.setRef(key, resolve(otherValue.getChild()), otherValue.getAttributes());
          } else if (otherValue instanceof property_graph.RefSet || otherValue instanceof property_graph.RefList) for (const ref of otherValue.values()) this.addRef(key, resolve(ref.getChild()), ref.getAttributes());
          else if (otherValue instanceof property_graph.RefMap) for (const subkey of otherValue.keys()) {
            const ref = otherValue.get(subkey);
            this.setRefMap(key, subkey, resolve(ref.getChild()), ref.getAttributes());
          }
          else if (isPlainObject(otherValue)) this[property_graph.$attributes][key] = JSON.parse(JSON.stringify(otherValue));
          else if (Array.isArray(otherValue) || otherValue instanceof ArrayBuffer || ArrayBuffer.isView(otherValue)) this[property_graph.$attributes][key] = otherValue.slice();
          else this[property_graph.$attributes][key] = otherValue;
        }
        return this;
      }
      /**
      * Returns true if two properties are deeply equivalent, recursively comparing the attributes
      * of the properties. Optionally, a 'skip' set may be included, specifying attributes whose
      * values should not be considered in the comparison.
      *
      * Example: Two {@link Primitive Primitives} are equivalent if they have accessors and
      * materials with equivalent content — but not necessarily the same specific accessors
      * and materials.
      */
      equals(other, skip = EMPTY_SET) {
        if (this === other) return true;
        if (this.propertyType !== other.propertyType) return false;
        for (const key in this[property_graph.$attributes]) {
          if (skip.has(key)) continue;
          const a = this[property_graph.$attributes][key];
          const b = other[property_graph.$attributes][key];
          if (a instanceof property_graph.GraphEdge || b instanceof property_graph.GraphEdge) {
            if (!equalsRef(a, b)) return false;
          } else if (a instanceof property_graph.RefSet || b instanceof property_graph.RefSet || a instanceof property_graph.RefList || b instanceof property_graph.RefList) {
            if (!equalsRefSet(a, b)) return false;
          } else if (a instanceof property_graph.RefMap || b instanceof property_graph.RefMap) {
            if (!equalsRefMap(a, b)) return false;
          } else if (isPlainObject(a) || isPlainObject(b)) {
            if (!equalsObject(a, b)) return false;
          } else if (isArray(a) || isArray(b)) {
            if (!equalsArray(a, b)) return false;
          } else if (a !== b) return false;
        }
        return true;
      }
      detach() {
        this.graph.disconnectParents(this, (n) => n.propertyType !== "Root");
        return this;
      }
      /**
      * Returns a list of all properties that hold a reference to this property. For example, a
      * material may hold references to various textures, but a texture does not hold references
      * to the materials that use it.
      *
      * It is often necessary to filter the results for a particular type: some resources, like
      * {@link Accessor}s, may be referenced by different types of properties. Most properties
      * include the {@link Root} as a parent, which is usually not of interest.
      *
      * Usage:
      *
      * ```ts
      * const materials = texture
      * 	.listParents()
      * 	.filter((p) => p instanceof Material)
      * ```
      */
      listParents() {
        return this.graph.listParents(this);
      }
    };
    var ExtensibleProperty = class extends Property {
      getDefaults() {
        return Object.assign(super.getDefaults(), { extensions: new property_graph.RefMap() });
      }
      /** Returns an {@link ExtensionProperty} attached to this Property, if any. */
      getExtension(name) {
        return this.getRefMap("extensions", name);
      }
      /**
      * Attaches the given {@link ExtensionProperty} to this Property. For a given extension, only
      * one ExtensionProperty may be attached to any one Property at a time.
      */
      setExtension(name, extensionProperty) {
        if (extensionProperty) extensionProperty._validateParent(this);
        return this.setRefMap("extensions", name, extensionProperty);
      }
      /** Lists all {@link ExtensionProperty} instances attached to this Property. */
      listExtensions() {
        return this.listRefMapValues("extensions");
      }
    };
    var Accessor = class Accessor2 extends ExtensibleProperty {
      /**********************************************************************************************
      * Constants.
      */
      /** Element type contained by the accessor (SCALAR, VEC2, ...). */
      static Type = {
        /** Scalar, having 1 value per element. */
        SCALAR: "SCALAR",
        /** 2-component vector, having 2 components per element. */
        VEC2: "VEC2",
        /** 3-component vector, having 3 components per element. */
        VEC3: "VEC3",
        /** 4-component vector, having 4 components per element. */
        VEC4: "VEC4",
        /** 2x2 matrix, having 4 components per element. */
        MAT2: "MAT2",
        /** 3x3 matrix, having 9 components per element. */
        MAT3: "MAT3",
        /** 4x3 matrix, having 16 components per element. */
        MAT4: "MAT4"
      };
      /** Data type of the values composing each element in the accessor. */
      static ComponentType = {
        /**
        * 1-byte signed integer, stored as
        * {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Int8Array Int8Array}.
        */
        BYTE: 5120,
        /**
        * 1-byte unsigned integer, stored as
        * {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array Uint8Array}.
        */
        UNSIGNED_BYTE: 5121,
        /**
        * 2-byte signed integer, stored as
        * {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Int16Array Int16Array}.
        */
        SHORT: 5122,
        /**
        * 2-byte unsigned integer, stored as
        * {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint16Array Uint16Array}.
        */
        UNSIGNED_SHORT: 5123,
        /**
        * 4-byte unsigned integer, stored as
        * {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint32Array Uint32Array}.
        */
        UNSIGNED_INT: 5125,
        /**
        * 4-byte floating point number, stored as
        * {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Float32Array Float32Array}.
        */
        FLOAT: 5126,
        /**
        * 2-byte floating point number, stored as
        * {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Float16Array Float16Array}.
        * Requires {@link KHRAccessorFloat16}.
        */
        FLOAT16: 5131,
        /**
        * 8-byte floating point number, stored as
        * {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Float64Array Float64Array}.
        * Requires {@link KHRAccessorFloat64}.
        */
        FLOAT64: 5130
      };
      /**********************************************************************************************
      * Instance.
      */
      init() {
        this.propertyType = "Accessor";
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          array: null,
          type: Accessor2.Type.SCALAR,
          componentType: Accessor2.ComponentType.FLOAT,
          normalized: false,
          sparse: false,
          buffer: null
        });
      }
      /**********************************************************************************************
      * Static.
      */
      /** Returns size of a given element type, in components. */
      static getElementSize(type) {
        switch (type) {
          case Accessor2.Type.SCALAR:
            return 1;
          case Accessor2.Type.VEC2:
            return 2;
          case Accessor2.Type.VEC3:
            return 3;
          case Accessor2.Type.VEC4:
            return 4;
          case Accessor2.Type.MAT2:
            return 4;
          case Accessor2.Type.MAT3:
            return 9;
          case Accessor2.Type.MAT4:
            return 16;
          default:
            throw new Error("Unexpected type: " + type);
        }
      }
      /** Returns size of a given component type, in bytes. */
      static getComponentSize(componentType) {
        switch (componentType) {
          case Accessor2.ComponentType.BYTE:
          case Accessor2.ComponentType.UNSIGNED_BYTE:
            return 1;
          case Accessor2.ComponentType.SHORT:
          case Accessor2.ComponentType.UNSIGNED_SHORT:
            return 2;
          case Accessor2.ComponentType.UNSIGNED_INT:
          case Accessor2.ComponentType.FLOAT:
            return 4;
          case Accessor2.ComponentType.FLOAT16:
            return 2;
          case Accessor2.ComponentType.FLOAT64:
            return 8;
          default:
            throw new Error("Unexpected component type: " + componentType);
        }
      }
      /**********************************************************************************************
      * Min/max bounds.
      */
      /**
      * Minimum value of each component in this attribute. Unlike in a final glTF file, values
      * returned by this method will reflect the minimum accounting for {@link .normalized}
      * state.
      */
      getMinNormalized(target) {
        const normalized = this.getNormalized();
        const elementSize = this.getElementSize();
        const componentType = this.getComponentType();
        this.getMin(target);
        if (normalized) for (let j = 0; j < elementSize; j++) target[j] = MathUtils2.decodeNormalizedInt(target[j], componentType);
        return target;
      }
      /**
      * Minimum value of each component in this attribute. Values returned by this method do not
      * reflect normalization: use {@link .getMinNormalized} in that case.
      */
      getMin(target) {
        const array = this.getArray();
        const count = this.getCount();
        const elementSize = this.getElementSize();
        for (let j = 0; j < elementSize; j++) target[j] = Infinity;
        for (let i = 0; i < count * elementSize; i += elementSize) for (let j = 0; j < elementSize; j++) {
          const value = array[i + j];
          if (Number.isFinite(value)) target[j] = Math.min(target[j], value);
        }
        return target;
      }
      /**
      * Maximum value of each component in this attribute. Unlike in a final glTF file, values
      * returned by this method will reflect the minimum accounting for {@link .normalized}
      * state.
      */
      getMaxNormalized(target) {
        const normalized = this.getNormalized();
        const elementSize = this.getElementSize();
        const componentType = this.getComponentType();
        this.getMax(target);
        if (normalized) for (let j = 0; j < elementSize; j++) target[j] = MathUtils2.decodeNormalizedInt(target[j], componentType);
        return target;
      }
      /**
      * Maximum value of each component in this attribute. Values returned by this method do not
      * reflect normalization: use {@link .getMinNormalized} in that case.
      */
      getMax(target) {
        const array = this.get("array");
        const count = this.getCount();
        const elementSize = this.getElementSize();
        for (let j = 0; j < elementSize; j++) target[j] = -Infinity;
        for (let i = 0; i < count * elementSize; i += elementSize) for (let j = 0; j < elementSize; j++) {
          const value = array[i + j];
          if (Number.isFinite(value)) target[j] = Math.max(target[j], value);
        }
        return target;
      }
      /**********************************************************************************************
      * Layout.
      */
      /**
      * Number of elements in the accessor. An array of length 30, containing 10 `VEC3` elements,
      * will have a count of 10.
      */
      getCount() {
        const array = this.get("array");
        return array ? array.length / this.getElementSize() : 0;
      }
      /** Type of element stored in the accessor. `VEC2`, `VEC3`, etc. */
      getType() {
        return this.get("type");
      }
      /**
      * Sets type of element stored in the accessor. `VEC2`, `VEC3`, etc. Array length must be a
      * multiple of the component size (`VEC2` = 2, `VEC3` = 3, ...) for the selected type.
      */
      setType(type) {
        return this.set("type", type);
      }
      /**
      * Number of components in each element of the accessor. For example, the element size of a
      * `VEC2` accessor is 2. This value is determined automatically based on array length and
      * accessor type, specified with {@link Accessor.setType setType()}.
      */
      getElementSize() {
        return Accessor2.getElementSize(this.get("type"));
      }
      /**
      * Size of each component (a value in the raw array), in bytes. For example, the
      * `componentSize` of data backed by a `float32` array is 4 bytes.
      */
      getComponentSize() {
        return this.get("array").BYTES_PER_ELEMENT;
      }
      /**
      * Component type (float32, uint16, etc.). This value is determined automatically, and can only
      * be modified by replacing the underlying array.
      */
      getComponentType() {
        return this.get("componentType");
      }
      /**********************************************************************************************
      * Normalization.
      */
      /**
      * Specifies whether integer data values should be normalized (true) to [0, 1] (for unsigned
      * types) or [-1, 1] (for signed types), or converted directly (false) when they are accessed.
      * This property is defined only for accessors that contain vertex attributes or animation
      * output data.
      */
      getNormalized() {
        return this.get("normalized");
      }
      /**
      * Specifies whether integer data values should be normalized (true) to [0, 1] (for unsigned
      * types) or [-1, 1] (for signed types), or converted directly (false) when they are accessed.
      * This property is defined only for accessors that contain vertex attributes or animation
      * output data.
      */
      setNormalized(normalized) {
        return this.set("normalized", normalized);
      }
      /**********************************************************************************************
      * Data access.
      */
      /**
      * Returns the scalar element value at the given index. For
      * {@link Accessor.getNormalized normalized} integer accessors, values are
      * decoded and returned in floating-point form.
      */
      getScalar(index) {
        const elementSize = this.getElementSize();
        const componentType = this.getComponentType();
        const array = this.getArray();
        if (this.getNormalized()) return MathUtils2.decodeNormalizedInt(array[index * elementSize], componentType);
        return array[index * elementSize];
      }
      /**
      * Assigns the scalar element value at the given index. For
      * {@link Accessor.getNormalized normalized} integer accessors, "value" should be
      * given in floating-point form — it will be integer-encoded before writing
      * to the underlying array.
      */
      setScalar(index, x) {
        const elementSize = this.getElementSize();
        const componentType = this.getComponentType();
        const array = this.getArray();
        if (this.getNormalized()) array[index * elementSize] = MathUtils2.encodeNormalizedInt(x, componentType);
        else array[index * elementSize] = x;
        return this;
      }
      /**
      * Returns the vector or matrix element value at the given index. For
      * {@link Accessor.getNormalized normalized} integer accessors, values are
      * decoded and returned in floating-point form.
      *
      * Example:
      *
      * ```javascript
      * import { add } from 'gl-matrix/add';
      *
      * const element = [];
      * const offset = [1, 1, 1];
      *
      * for (let i = 0; i < accessor.getCount(); i++) {
      * 	accessor.getElement(i, element);
      * 	add(element, element, offset);
      * 	accessor.setElement(i, element);
      * }
      * ```
      */
      getElement(index, target) {
        const normalized = this.getNormalized();
        const elementSize = this.getElementSize();
        const componentType = this.getComponentType();
        const array = this.getArray();
        for (let i = 0; i < elementSize; i++) if (normalized) target[i] = MathUtils2.decodeNormalizedInt(array[index * elementSize + i], componentType);
        else target[i] = array[index * elementSize + i];
        return target;
      }
      /**
      * Assigns the vector or matrix element value at the given index. For
      * {@link Accessor.getNormalized normalized} integer accessors, "value" should be
      * given in floating-point form — it will be integer-encoded before writing
      * to the underlying array.
      *
      * Example:
      *
      * ```javascript
      * import { add } from 'gl-matrix/add';
      *
      * const element = [];
      * const offset = [1, 1, 1];
      *
      * for (let i = 0; i < accessor.getCount(); i++) {
      * 	accessor.getElement(i, element);
      * 	add(element, element, offset);
      * 	accessor.setElement(i, element);
      * }
      * ```
      */
      setElement(index, value) {
        const normalized = this.getNormalized();
        const elementSize = this.getElementSize();
        const componentType = this.getComponentType();
        const array = this.getArray();
        for (let i = 0; i < elementSize; i++) if (normalized) array[index * elementSize + i] = MathUtils2.encodeNormalizedInt(value[i], componentType);
        else array[index * elementSize + i] = value[i];
        return this;
      }
      /**********************************************************************************************
      * Raw data storage.
      */
      /**
      * Specifies whether the accessor should be stored sparsely. When written to a glTF file, sparse
      * accessors store only values that differ from base values. When loaded in glTF Transform (or most
      * runtimes) a sparse accessor can be treated like any other accessor. Currently, glTF Transform always
      * uses zeroes for the base values when writing files.
      * @experimental
      */
      getSparse() {
        return this.get("sparse");
      }
      /**
      * Specifies whether the accessor should be stored sparsely. When written to a glTF file, sparse
      * accessors store only values that differ from base values. When loaded in glTF Transform (or most
      * runtimes) a sparse accessor can be treated like any other accessor. Currently, glTF Transform always
      * uses zeroes for the base values when writing files.
      * @experimental
      */
      setSparse(sparse) {
        return this.set("sparse", sparse);
      }
      /** Returns the {@link Buffer} into which this accessor will be organized. */
      getBuffer() {
        return this.getRef("buffer");
      }
      /** Assigns the {@link Buffer} into which this accessor will be organized. */
      setBuffer(buffer) {
        return this.setRef("buffer", buffer);
      }
      /** Returns the raw typed array underlying this accessor. */
      getArray() {
        return this.get("array");
      }
      /** Assigns the raw typed array underlying this accessor. */
      setArray(array) {
        this.set("componentType", array ? arrayToComponentType(array) : Accessor2.ComponentType.FLOAT);
        this.set("array", array);
        return this;
      }
      /** Returns the total bytelength of this accessor, exclusive of padding. */
      getByteLength() {
        const array = this.get("array");
        return array ? array.byteLength : 0;
      }
    };
    function arrayToComponentType(array) {
      switch (array.constructor) {
        case Float32Array:
          return Accessor.ComponentType.FLOAT;
        case Uint32Array:
          return Accessor.ComponentType.UNSIGNED_INT;
        case Uint16Array:
          return Accessor.ComponentType.UNSIGNED_SHORT;
        case Uint8Array:
          return Accessor.ComponentType.UNSIGNED_BYTE;
        case Int16Array:
          return Accessor.ComponentType.SHORT;
        case Int8Array:
          return Accessor.ComponentType.BYTE;
        case Float64Array:
          return Accessor.ComponentType.FLOAT64;
      }
      if (typeof Float16Array !== "undefined" && array.constructor === Float16Array) return Accessor.ComponentType.FLOAT16;
      throw new Error("Unknown accessor componentType.");
    }
    var Animation = class extends ExtensibleProperty {
      init() {
        this.propertyType = "Animation";
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          channels: new property_graph.RefSet(),
          samplers: new property_graph.RefSet()
        });
      }
      /** Adds an {@link AnimationChannel} to this Animation. */
      addChannel(channel) {
        return this.addRef("channels", channel);
      }
      /** Removes an {@link AnimationChannel} from this Animation. */
      removeChannel(channel) {
        return this.removeRef("channels", channel);
      }
      /** Lists {@link AnimationChannel}s in this Animation. */
      listChannels() {
        return this.listRefs("channels");
      }
      /** Adds an {@link AnimationSampler} to this Animation. */
      addSampler(sampler) {
        return this.addRef("samplers", sampler);
      }
      /** Removes an {@link AnimationSampler} from this Animation. */
      removeSampler(sampler) {
        return this.removeRef("samplers", sampler);
      }
      /** Lists {@link AnimationSampler}s in this Animation. */
      listSamplers() {
        return this.listRefs("samplers");
      }
    };
    var AnimationChannel = class extends ExtensibleProperty {
      /**********************************************************************************************
      * Constants.
      */
      /** Name of the property to be modified by an animation channel. */
      static TargetPath = {
        /** Channel targets {@link Node.setTranslation}. */
        TRANSLATION: "translation",
        /** Channel targets {@link Node.setRotation}. */
        ROTATION: "rotation",
        /** Channel targets {@link Node.setScale}. */
        SCALE: "scale",
        /** Channel targets {@link Node.setWeights}, affecting {@link PrimitiveTarget} weights. */
        WEIGHTS: "weights"
      };
      /**********************************************************************************************
      * Instance.
      */
      init() {
        this.propertyType = "AnimationChannel";
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          targetPath: null,
          targetNode: null,
          sampler: null
        });
      }
      /**********************************************************************************************
      * Properties.
      */
      /**
      * Path (property) animated on the target {@link Node}. Supported values include:
      * `translation`, `rotation`, `scale`, or `weights`.
      */
      getTargetPath() {
        return this.get("targetPath");
      }
      /**
      * Path (property) animated on the target {@link Node}. Supported values include:
      * `translation`, `rotation`, `scale`, or `weights`.
      */
      setTargetPath(targetPath) {
        return this.set("targetPath", targetPath);
      }
      /** Target {@link Node} animated by the channel. */
      getTargetNode() {
        return this.getRef("targetNode");
      }
      /** Target {@link Node} animated by the channel. */
      setTargetNode(targetNode) {
        return this.setRef("targetNode", targetNode);
      }
      /**
      * Keyframe data input/output values for the channel. Must be attached to the same
      * {@link Animation}.
      */
      getSampler() {
        return this.getRef("sampler");
      }
      /**
      * Keyframe data input/output values for the channel. Must be attached to the same
      * {@link Animation}.
      */
      setSampler(sampler) {
        return this.setRef("sampler", sampler);
      }
    };
    var AnimationSampler = class AnimationSampler2 extends ExtensibleProperty {
      /**********************************************************************************************
      * Constants.
      */
      /** Interpolation method. */
      static Interpolation = {
        /** Animated values are linearly interpolated between keyframes. */
        LINEAR: "LINEAR",
        /** Animated values remain constant from one keyframe until the next keyframe. */
        STEP: "STEP",
        /** Animated values are interpolated according to given cubic spline tangents. */
        CUBICSPLINE: "CUBICSPLINE"
      };
      /**********************************************************************************************
      * Instance.
      */
      init() {
        this.propertyType = "AnimationSampler";
      }
      getDefaultAttributes() {
        return Object.assign(super.getDefaults(), {
          interpolation: AnimationSampler2.Interpolation.LINEAR,
          input: null,
          output: null
        });
      }
      /**********************************************************************************************
      * Static.
      */
      /** Interpolation mode: `STEP`, `LINEAR`, or `CUBICSPLINE`. */
      getInterpolation() {
        return this.get("interpolation");
      }
      /** Interpolation mode: `STEP`, `LINEAR`, or `CUBICSPLINE`. */
      setInterpolation(interpolation) {
        return this.set("interpolation", interpolation);
      }
      /** Times for each keyframe, in seconds. */
      getInput() {
        return this.getRef("input");
      }
      /** Times for each keyframe, in seconds. */
      setInput(input) {
        return this.setRef("input", input, { usage: "OTHER" });
      }
      /**
      * Values for each keyframe. For `CUBICSPLINE` interpolation, output also contains in/out
      * tangents.
      */
      getOutput() {
        return this.getRef("output");
      }
      /**
      * Values for each keyframe. For `CUBICSPLINE` interpolation, output also contains in/out
      * tangents.
      */
      setOutput(output) {
        return this.setRef("output", output, { usage: "OTHER" });
      }
    };
    var Buffer$1 = class extends ExtensibleProperty {
      init() {
        this.propertyType = "Buffer";
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), { uri: "" });
      }
      /**
      * Returns the URI (or filename) of this buffer (e.g. 'myBuffer.bin'). URIs are strongly
      * encouraged to be relative paths, rather than absolute. Use of a protocol (like `file://`)
      * is possible for custom applications, but will limit the compatibility of the asset with most
      * tools.
      *
      * Buffers commonly use the extension `.bin`, though this is not required.
      */
      getURI() {
        return this.get("uri");
      }
      /**
      * Sets the URI (or filename) of this buffer (e.g. 'myBuffer.bin'). URIs are strongly
      * encouraged to be relative paths, rather than absolute. Use of a protocol (like `file://`)
      * is possible for custom applications, but will limit the compatibility of the asset with most
      * tools.
      *
      * Buffers commonly use the extension `.bin`, though this is not required.
      */
      setURI(uri) {
        return this.set("uri", uri);
      }
    };
    var Camera = class Camera2 extends ExtensibleProperty {
      /**********************************************************************************************
      * Constants.
      */
      static Type = {
        /** A perspective camera representing a perspective projection matrix. */
        PERSPECTIVE: "perspective",
        /** An orthographic camera representing an orthographic projection matrix. */
        ORTHOGRAPHIC: "orthographic"
      };
      /**********************************************************************************************
      * Instance.
      */
      init() {
        this.propertyType = "Camera";
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          type: Camera2.Type.PERSPECTIVE,
          znear: 0.1,
          zfar: 100,
          aspectRatio: null,
          yfov: Math.PI * 2 * 50 / 360,
          xmag: 1,
          ymag: 1
        });
      }
      /**********************************************************************************************
      * Common.
      */
      /** Specifies if the camera uses a perspective or orthographic projection. */
      getType() {
        return this.get("type");
      }
      /** Specifies if the camera uses a perspective or orthographic projection. */
      setType(type) {
        return this.set("type", type);
      }
      /** Floating-point distance to the near clipping plane. */
      getZNear() {
        return this.get("znear");
      }
      /** Floating-point distance to the near clipping plane. */
      setZNear(znear) {
        return this.set("znear", znear);
      }
      /**
      * Floating-point distance to the far clipping plane. When defined, zfar must be greater than
      * znear. If zfar is undefined, runtime must use infinite projection matrix.
      */
      getZFar() {
        return this.get("zfar");
      }
      /**
      * Floating-point distance to the far clipping plane. When defined, zfar must be greater than
      * znear. If zfar is undefined, runtime must use infinite projection matrix.
      */
      setZFar(zfar) {
        return this.set("zfar", zfar);
      }
      /**********************************************************************************************
      * Perspective.
      */
      /**
      * Floating-point aspect ratio of the field of view. When undefined, the aspect ratio of the
      * canvas is used.
      */
      getAspectRatio() {
        return this.get("aspectRatio");
      }
      /**
      * Floating-point aspect ratio of the field of view. When undefined, the aspect ratio of the
      * canvas is used.
      */
      setAspectRatio(aspectRatio) {
        return this.set("aspectRatio", aspectRatio);
      }
      /** Floating-point vertical field of view in radians. */
      getYFov() {
        return this.get("yfov");
      }
      /** Floating-point vertical field of view in radians. */
      setYFov(yfov) {
        return this.set("yfov", yfov);
      }
      /**********************************************************************************************
      * Orthographic.
      */
      /**
      * Floating-point horizontal magnification of the view, and half the view's width
      * in world units.
      */
      getXMag() {
        return this.get("xmag");
      }
      /**
      * Floating-point horizontal magnification of the view, and half the view's width
      * in world units.
      */
      setXMag(xmag) {
        return this.set("xmag", xmag);
      }
      /**
      * Floating-point vertical magnification of the view, and half the view's height
      * in world units.
      */
      getYMag() {
        return this.get("ymag");
      }
      /**
      * Floating-point vertical magnification of the view, and half the view's height
      * in world units.
      */
      setYMag(ymag) {
        return this.set("ymag", ymag);
      }
    };
    var ExtensionProperty = class extends Property {
      static EXTENSION_NAME;
      /** @hidden */
      _validateParent(parent) {
        if (!this.parentTypes.includes(parent.propertyType)) throw new Error(`Parent "${parent.propertyType}" invalid for child "${this.propertyType}".`);
      }
    };
    var TextureInfo = class TextureInfo2 extends ExtensibleProperty {
      /**********************************************************************************************
      * Constants.
      */
      /** UV wrapping mode. Values correspond to WebGL enums. */
      static WrapMode = {
        /** */
        CLAMP_TO_EDGE: 33071,
        /** */
        MIRRORED_REPEAT: 33648,
        /** */
        REPEAT: 10497
      };
      /** Magnification filter. Values correspond to WebGL enums. */
      static MagFilter = {
        /** */
        NEAREST: 9728,
        /** */
        LINEAR: 9729
      };
      /** Minification filter. Values correspond to WebGL enums. */
      static MinFilter = {
        /** */
        NEAREST: 9728,
        /** */
        LINEAR: 9729,
        /** */
        NEAREST_MIPMAP_NEAREST: 9984,
        /** */
        LINEAR_MIPMAP_NEAREST: 9985,
        /** */
        NEAREST_MIPMAP_LINEAR: 9986,
        /** */
        LINEAR_MIPMAP_LINEAR: 9987
      };
      /**********************************************************************************************
      * Instance.
      */
      init() {
        this.propertyType = "TextureInfo";
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          texCoord: 0,
          magFilter: null,
          minFilter: null,
          wrapS: TextureInfo2.WrapMode.REPEAT,
          wrapT: TextureInfo2.WrapMode.REPEAT
        });
      }
      /**********************************************************************************************
      * Texture coordinates.
      */
      /** Returns the texture coordinate (UV set) index for the texture. */
      getTexCoord() {
        return this.get("texCoord");
      }
      /** Sets the texture coordinate (UV set) index for the texture. */
      setTexCoord(texCoord) {
        return this.set("texCoord", texCoord);
      }
      /**********************************************************************************************
      * Min/mag filter.
      */
      /** Returns the magnification filter applied to the texture. */
      getMagFilter() {
        return this.get("magFilter");
      }
      /** Sets the magnification filter applied to the texture. */
      setMagFilter(magFilter) {
        return this.set("magFilter", magFilter);
      }
      /** Sets the minification filter applied to the texture. */
      getMinFilter() {
        return this.get("minFilter");
      }
      /** Returns the minification filter applied to the texture. */
      setMinFilter(minFilter) {
        return this.set("minFilter", minFilter);
      }
      /**********************************************************************************************
      * UV wrapping.
      */
      /** Returns the S (U) wrapping mode for UVs used by the texture. */
      getWrapS() {
        return this.get("wrapS");
      }
      /** Sets the S (U) wrapping mode for UVs used by the texture. */
      setWrapS(wrapS) {
        return this.set("wrapS", wrapS);
      }
      /** Returns the T (V) wrapping mode for UVs used by the texture. */
      getWrapT() {
        return this.get("wrapT");
      }
      /** Sets the T (V) wrapping mode for UVs used by the texture. */
      setWrapT(wrapT) {
        return this.set("wrapT", wrapT);
      }
    };
    var { R, G, B, A } = TextureChannel;
    var Material = class Material2 extends ExtensibleProperty {
      /**********************************************************************************************
      * Constants.
      */
      static AlphaMode = {
        /**
        * The alpha value is ignored and the rendered output is fully opaque
        */
        OPAQUE: "OPAQUE",
        /**
        * The rendered output is either fully opaque or fully transparent depending on the alpha
        * value and the specified alpha cutoff value
        */
        MASK: "MASK",
        /**
        * The alpha value is used to composite the source and destination areas. The rendered
        * output is combined with the background using the normal painting operation (i.e. the
        * Porter and Duff over operator)
        */
        BLEND: "BLEND"
      };
      /**********************************************************************************************
      * Instance.
      */
      init() {
        this.propertyType = "Material";
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          alphaMode: Material2.AlphaMode.OPAQUE,
          alphaCutoff: 0.5,
          doubleSided: false,
          baseColorFactor: [
            1,
            1,
            1,
            1
          ],
          baseColorTexture: null,
          baseColorTextureInfo: new TextureInfo(this.graph, "baseColorTextureInfo"),
          emissiveFactor: [
            0,
            0,
            0
          ],
          emissiveTexture: null,
          emissiveTextureInfo: new TextureInfo(this.graph, "emissiveTextureInfo"),
          normalScale: 1,
          normalTexture: null,
          normalTextureInfo: new TextureInfo(this.graph, "normalTextureInfo"),
          occlusionStrength: 1,
          occlusionTexture: null,
          occlusionTextureInfo: new TextureInfo(this.graph, "occlusionTextureInfo"),
          roughnessFactor: 1,
          metallicFactor: 1,
          metallicRoughnessTexture: null,
          metallicRoughnessTextureInfo: new TextureInfo(this.graph, "metallicRoughnessTextureInfo")
        });
      }
      /**********************************************************************************************
      * Double-sided / culling.
      */
      /** Returns true when both sides of triangles should be rendered. May impact performance. */
      getDoubleSided() {
        return this.get("doubleSided");
      }
      /** Sets whether to render both sides of triangles. May impact performance. */
      setDoubleSided(doubleSided) {
        return this.set("doubleSided", doubleSided);
      }
      /**********************************************************************************************
      * Alpha.
      */
      /** Returns material alpha, equivalent to baseColorFactor[3]. */
      getAlpha() {
        return this.get("baseColorFactor")[3];
      }
      /** Sets material alpha, equivalent to baseColorFactor[3]. */
      setAlpha(alpha) {
        const baseColorFactor = this.get("baseColorFactor").slice();
        baseColorFactor[3] = alpha;
        return this.set("baseColorFactor", baseColorFactor);
      }
      /**
      * Returns the mode of the material's alpha channels, which are provided by `baseColorFactor`
      * and `baseColorTexture`.
      *
      * - `OPAQUE`: Alpha value is ignored and the rendered output is fully opaque.
      * - `BLEND`: Alpha value is used to determine the transparency each pixel on a surface, and
      * 	the fraction of surface vs. background color in the final result. Alpha blending creates
      *	significant edge cases in realtime renderers, and some care when structuring the model is
      * 	necessary for good results. In particular, transparent geometry should be kept in separate
      * 	meshes or primitives from opaque geometry. The `depthWrite` or `zWrite` settings in engines
      * 	should usually be disabled on transparent materials.
      * - `MASK`: Alpha value is compared against `alphaCutoff` threshold for each pixel on a
      * 	surface, and the pixel is either fully visible or fully discarded based on that cutoff.
      * 	This technique is useful for things like leafs/foliage, grass, fabric meshes, and other
      * 	surfaces where no semitransparency is needed. With a good choice of `alphaCutoff`, surfaces
      * 	that don't require semitransparency can avoid the performance penalties and visual issues
      * 	involved with `BLEND` transparency.
      *
      * Reference:
      * - [glTF → material.alphaMode](https://github.com/KhronosGroup/gltf/blob/main/specification/2.0/README.md#materialalphamode)
      */
      getAlphaMode() {
        return this.get("alphaMode");
      }
      /** Sets the mode of the material's alpha channels. See {@link Material.getAlphaMode getAlphaMode} for details. */
      setAlphaMode(alphaMode) {
        return this.set("alphaMode", alphaMode);
      }
      /** Returns the visibility threshold; applied only when `.alphaMode='MASK'`. */
      getAlphaCutoff() {
        return this.get("alphaCutoff");
      }
      /** Sets the visibility threshold; applied only when `.alphaMode='MASK'`. */
      setAlphaCutoff(alphaCutoff) {
        return this.set("alphaCutoff", alphaCutoff);
      }
      /**********************************************************************************************
      * Base color.
      */
      /**
      * Base color / albedo factor; Linear-sRGB components.
      * See {@link Material.getBaseColorTexture getBaseColorTexture}.
      */
      getBaseColorFactor() {
        return this.get("baseColorFactor");
      }
      /**
      * Base color / albedo factor; Linear-sRGB components.
      * See {@link Material.getBaseColorTexture getBaseColorTexture}.
      */
      setBaseColorFactor(baseColorFactor) {
        return this.set("baseColorFactor", baseColorFactor);
      }
      /**
      * Base color / albedo. The visible color of a non-metallic surface under constant ambient
      * light would be a linear combination (multiplication) of its vertex colors, base color
      * factor, and base color texture. Lighting, and reflections in metallic or smooth surfaces,
      * also effect the final color. The alpha (`.a`) channel of base color factors and textures
      * will have varying effects, based on the setting of {@link Material.getAlphaMode getAlphaMode}.
      *
      * Reference:
      * - [glTF → material.pbrMetallicRoughness.baseColorFactor](https://github.com/KhronosGroup/gltf/blob/main/specification/2.0/README.md#pbrmetallicroughnessbasecolorfactor)
      */
      getBaseColorTexture() {
        return this.getRef("baseColorTexture");
      }
      /**
      * Settings affecting the material's use of its base color texture. If no texture is attached,
      * {@link TextureInfo} is `null`.
      */
      getBaseColorTextureInfo() {
        return this.getRef("baseColorTexture") ? this.getRef("baseColorTextureInfo") : null;
      }
      /** Sets base color / albedo texture. See {@link Material.getBaseColorTexture getBaseColorTexture}. */
      setBaseColorTexture(texture) {
        return this.setRef("baseColorTexture", texture, {
          channels: R | G | B | A,
          isColor: true
        });
      }
      /**********************************************************************************************
      * Emissive.
      */
      /** Emissive color; Linear-sRGB components. See {@link Material.getEmissiveTexture getEmissiveTexture}. */
      getEmissiveFactor() {
        return this.get("emissiveFactor");
      }
      /** Emissive color; Linear-sRGB components. See {@link Material.getEmissiveTexture getEmissiveTexture}. */
      setEmissiveFactor(emissiveFactor) {
        return this.set("emissiveFactor", emissiveFactor);
      }
      /**
      * Emissive texture. Emissive color is added to any base color of the material, after any
      * lighting/shadowing are applied. An emissive color does not inherently "glow", or affect
      * objects around it at all. To create that effect, most viewers must also enable a
      * post-processing effect called "bloom".
      *
      * Reference:
      * - [glTF → material.emissiveTexture](https://github.com/KhronosGroup/gltf/blob/main/specification/2.0/README.md#materialemissivetexture)
      */
      getEmissiveTexture() {
        return this.getRef("emissiveTexture");
      }
      /**
      * Settings affecting the material's use of its emissive texture. If no texture is attached,
      * {@link TextureInfo} is `null`.
      */
      getEmissiveTextureInfo() {
        return this.getRef("emissiveTexture") ? this.getRef("emissiveTextureInfo") : null;
      }
      /** Sets emissive texture. See {@link Material.getEmissiveTexture getEmissiveTexture}. */
      setEmissiveTexture(texture) {
        return this.setRef("emissiveTexture", texture, {
          channels: R | G | B,
          isColor: true
        });
      }
      /**********************************************************************************************
      * Normal.
      */
      /** Normal (surface detail) factor; linear multiplier. Affects `.normalTexture`. */
      getNormalScale() {
        return this.get("normalScale");
      }
      /** Normal (surface detail) factor; linear multiplier. Affects `.normalTexture`. */
      setNormalScale(scale) {
        return this.set("normalScale", scale);
      }
      /**
      * Normal (surface detail) texture.
      *
      * A tangent space normal map. The texture contains RGB components. Each texel represents the
      * XYZ components of a normal vector in tangent space. Red [0 to 255] maps to X [-1 to 1].
      * Green [0 to 255] maps to Y [-1 to 1]. Blue [128 to 255] maps to Z [1/255 to 1]. The normal
      * vectors use OpenGL conventions where +X is right and +Y is up. +Z points toward the viewer.
      *
      * Reference:
      * - [glTF → material.normalTexture](https://github.com/KhronosGroup/gltf/blob/main/specification/2.0/README.md#materialnormaltexture)
      */
      getNormalTexture() {
        return this.getRef("normalTexture");
      }
      /**
      * Settings affecting the material's use of its normal texture. If no texture is attached,
      * {@link TextureInfo} is `null`.
      */
      getNormalTextureInfo() {
        return this.getRef("normalTexture") ? this.getRef("normalTextureInfo") : null;
      }
      /** Sets normal (surface detail) texture. See {@link Material.getNormalTexture getNormalTexture}. */
      setNormalTexture(texture) {
        return this.setRef("normalTexture", texture, { channels: R | G | B });
      }
      /**********************************************************************************************
      * Occlusion.
      */
      /** (Ambient) Occlusion factor; linear multiplier. Affects `.occlusionTexture`. */
      getOcclusionStrength() {
        return this.get("occlusionStrength");
      }
      /** Sets (ambient) occlusion factor; linear multiplier. Affects `.occlusionTexture`. */
      setOcclusionStrength(strength) {
        return this.set("occlusionStrength", strength);
      }
      /**
      * (Ambient) Occlusion texture, generally used for subtle 'baked' shadowing effects that are
      * independent of an object's position, such as shading in inset areas and corners. Direct
      * lighting is not affected by occlusion, so at least one indirect light source must be present
      * in the scene for occlusion effects to be visible.
      *
      * The occlusion values are sampled from the R channel. Higher values indicate areas that
      * should receive full indirect lighting and lower values indicate no indirect lighting.
      *
      * Reference:
      * - [glTF → material.occlusionTexture](https://github.com/KhronosGroup/gltf/blob/main/specification/2.0/README.md#materialocclusiontexture)
      */
      getOcclusionTexture() {
        return this.getRef("occlusionTexture");
      }
      /**
      * Settings affecting the material's use of its occlusion texture. If no texture is attached,
      * {@link TextureInfo} is `null`.
      */
      getOcclusionTextureInfo() {
        return this.getRef("occlusionTexture") ? this.getRef("occlusionTextureInfo") : null;
      }
      /** Sets (ambient) occlusion texture. See {@link Material.getOcclusionTexture getOcclusionTexture}. */
      setOcclusionTexture(texture) {
        return this.setRef("occlusionTexture", texture, { channels: R });
      }
      /**********************************************************************************************
      * Metallic / roughness.
      */
      /**
      * Roughness factor; linear multiplier. Affects roughness channel of
      * `metallicRoughnessTexture`. See {@link Material.getMetallicRoughnessTexture getMetallicRoughnessTexture}.
      */
      getRoughnessFactor() {
        return this.get("roughnessFactor");
      }
      /**
      * Sets roughness factor; linear multiplier. Affects roughness channel of
      * `metallicRoughnessTexture`. See {@link Material.getMetallicRoughnessTexture getMetallicRoughnessTexture}.
      */
      setRoughnessFactor(factor) {
        return this.set("roughnessFactor", factor);
      }
      /**
      * Metallic factor; linear multiplier. Affects roughness channel of
      * `metallicRoughnessTexture`. See {@link Material.getMetallicRoughnessTexture getMetallicRoughnessTexture}.
      */
      getMetallicFactor() {
        return this.get("metallicFactor");
      }
      /**
      * Sets metallic factor; linear multiplier. Affects roughness channel of
      * `metallicRoughnessTexture`. See {@link Material.getMetallicRoughnessTexture getMetallicRoughnessTexture}.
      */
      setMetallicFactor(factor) {
        return this.set("metallicFactor", factor);
      }
      /**
      * Metallic roughness texture. The metalness values are sampled from the B channel. The
      * roughness values are sampled from the G channel. When a material is fully metallic,
      * or nearly so, it may require image-based lighting (i.e. an environment map) or global
      * illumination to appear well-lit.
      *
      * Reference:
      * - [glTF → material.pbrMetallicRoughness.metallicRoughnessTexture](https://github.com/KhronosGroup/gltf/blob/main/specification/2.0/README.md#pbrmetallicroughnessmetallicroughnesstexture)
      */
      getMetallicRoughnessTexture() {
        return this.getRef("metallicRoughnessTexture");
      }
      /**
      * Settings affecting the material's use of its metallic/roughness texture. If no texture is
      * attached, {@link TextureInfo} is `null`.
      */
      getMetallicRoughnessTextureInfo() {
        return this.getRef("metallicRoughnessTexture") ? this.getRef("metallicRoughnessTextureInfo") : null;
      }
      /**
      * Sets metallic/roughness texture.
      * See {@link Material.getMetallicRoughnessTexture getMetallicRoughnessTexture}.
      */
      setMetallicRoughnessTexture(texture) {
        return this.setRef("metallicRoughnessTexture", texture, { channels: G | B });
      }
    };
    var Mesh = class extends ExtensibleProperty {
      init() {
        this.propertyType = "Mesh";
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          weights: [],
          primitives: new property_graph.RefSet()
        });
      }
      /** Adds a {@link Primitive} to the mesh's draw call list. */
      addPrimitive(primitive) {
        return this.addRef("primitives", primitive);
      }
      /** Removes a {@link Primitive} from the mesh's draw call list. */
      removePrimitive(primitive) {
        return this.removeRef("primitives", primitive);
      }
      /** Lists {@link Primitive} draw calls of the mesh. */
      listPrimitives() {
        return this.listRefs("primitives");
      }
      /**
      * Initial weights of each {@link PrimitiveTarget} on this mesh. Each {@link Primitive} must
      * have the same number of targets. Most engines only support 4-8 active morph targets at a
      * time.
      */
      getWeights() {
        return this.get("weights");
      }
      /**
      * Initial weights of each {@link PrimitiveTarget} on this mesh. Each {@link Primitive} must
      * have the same number of targets. Most engines only support 4-8 active morph targets at a
      * time.
      */
      setWeights(weights) {
        return this.set("weights", weights);
      }
    };
    var Node = class extends ExtensibleProperty {
      init() {
        this.propertyType = "Node";
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          translation: [
            0,
            0,
            0
          ],
          rotation: [
            0,
            0,
            0,
            1
          ],
          scale: [
            1,
            1,
            1
          ],
          weights: [],
          camera: null,
          mesh: null,
          skin: null,
          children: new property_graph.RefSet()
        });
      }
      copy(other, resolve = COPY_IDENTITY) {
        if (resolve === COPY_IDENTITY) throw new Error("Node cannot be copied.");
        return super.copy(other, resolve);
      }
      /**********************************************************************************************
      * Local transform.
      */
      /** Returns the translation (position) of this Node in local space. */
      getTranslation() {
        return this.get("translation");
      }
      /** Returns the rotation (quaternion) of this Node in local space. */
      getRotation() {
        return this.get("rotation");
      }
      /** Returns the scale of this Node in local space. */
      getScale() {
        return this.get("scale");
      }
      /** Sets the translation (position) of this Node in local space. */
      setTranslation(translation) {
        return this.set("translation", translation);
      }
      /** Sets the rotation (quaternion) of this Node in local space. */
      setRotation(rotation) {
        return this.set("rotation", rotation);
      }
      /** Sets the scale of this Node in local space. */
      setScale(scale) {
        return this.set("scale", scale);
      }
      /** Returns the local matrix of this Node. */
      getMatrix() {
        return MathUtils2.compose(this.get("translation"), this.get("rotation"), this.get("scale"), []);
      }
      /** Sets the local matrix of this Node. Matrix will be decomposed to TRS properties. */
      setMatrix(matrix) {
        const translation = this.get("translation").slice();
        const rotation = this.get("rotation").slice();
        const scale = this.get("scale").slice();
        MathUtils2.decompose(matrix, translation, rotation, scale);
        return this.set("translation", translation).set("rotation", rotation).set("scale", scale);
      }
      /**********************************************************************************************
      * World transform.
      */
      /** Returns the translation (position) of this Node in world space. */
      getWorldTranslation() {
        const t = [
          0,
          0,
          0
        ];
        MathUtils2.decompose(this.getWorldMatrix(), t, [
          0,
          0,
          0,
          1
        ], [
          1,
          1,
          1
        ]);
        return t;
      }
      /** Returns the rotation (quaternion) of this Node in world space. */
      getWorldRotation() {
        const r = [
          0,
          0,
          0,
          1
        ];
        MathUtils2.decompose(this.getWorldMatrix(), [
          0,
          0,
          0
        ], r, [
          1,
          1,
          1
        ]);
        return r;
      }
      /** Returns the scale of this Node in world space. */
      getWorldScale() {
        const s = [
          1,
          1,
          1
        ];
        MathUtils2.decompose(this.getWorldMatrix(), [
          0,
          0,
          0
        ], [
          0,
          0,
          0,
          1
        ], s);
        return s;
      }
      /** Returns the world matrix of this Node. */
      getWorldMatrix() {
        const ancestors = [];
        for (let node = this; node != null; node = node.getParentNode()) ancestors.push(node);
        let ancestor;
        const worldMatrix = ancestors.pop().getMatrix();
        while (ancestor = ancestors.pop()) multiply(worldMatrix, worldMatrix, ancestor.getMatrix());
        return worldMatrix;
      }
      /**********************************************************************************************
      * Scene hierarchy.
      */
      /**
      * Adds the given Node as a child of this Node.
      *
      * Requirements:
      *
      * 1. Nodes MAY be root children of multiple {@link Scene Scenes}
      * 2. Nodes MUST NOT be children of >1 Node
      * 3. Nodes MUST NOT be children of both Nodes and {@link Scene Scenes}
      *
      * The `addChild` method enforces these restrictions automatically, and will
      * remove the new child from previous parents where needed. This behavior
      * may change in future major releases of the library.
      */
      addChild(child) {
        const parentNode = child.getParentNode();
        if (parentNode) parentNode.removeChild(child);
        for (const parent of child.listParents()) if (parent.propertyType === "Scene") parent.removeChild(child);
        return this.addRef("children", child);
      }
      /** Removes a Node from this Node's child Node list. */
      removeChild(child) {
        return this.removeRef("children", child);
      }
      /** Lists all child Nodes of this Node. */
      listChildren() {
        return this.listRefs("children");
      }
      /**
      * Returns the Node's unique parent Node within the scene graph. If the
      * Node has no parents, or is a direct child of the {@link Scene}
      * ("root node"), this method returns null.
      *
      * Unrelated to {@link Property.listParents}, which lists all resource
      * references from properties of any type ({@link Skin}, {@link Root}, ...).
      */
      getParentNode() {
        for (const parent of this.listParents()) if (parent.propertyType === "Node") return parent;
        return null;
      }
      /**********************************************************************************************
      * Attachments.
      */
      /** Returns the {@link Mesh}, if any, instantiated at this Node. */
      getMesh() {
        return this.getRef("mesh");
      }
      /**
      * Sets a {@link Mesh} to be instantiated at this Node. A single mesh may be instantiated by
      * multiple Nodes; reuse of this sort is strongly encouraged.
      */
      setMesh(mesh) {
        return this.setRef("mesh", mesh);
      }
      /** Returns the {@link Camera}, if any, instantiated at this Node. */
      getCamera() {
        return this.getRef("camera");
      }
      /** Sets a {@link Camera} to be instantiated at this Node. */
      setCamera(camera) {
        return this.setRef("camera", camera);
      }
      /** Returns the {@link Skin}, if any, instantiated at this Node. */
      getSkin() {
        return this.getRef("skin");
      }
      /** Sets a {@link Skin} to be instantiated at this Node. */
      setSkin(skin) {
        return this.setRef("skin", skin);
      }
      /**
      * Initial weights of each {@link PrimitiveTarget} for the mesh instance at this Node.
      * Most engines only support 4-8 active morph targets at a time.
      */
      getWeights() {
        return this.get("weights");
      }
      /**
      * Initial weights of each {@link PrimitiveTarget} for the mesh instance at this Node.
      * Most engines only support 4-8 active morph targets at a time.
      */
      setWeights(weights) {
        return this.set("weights", weights);
      }
      /**********************************************************************************************
      * Helpers.
      */
      /** Visits this {@link Node} and its descendants, top-down. */
      traverse(fn) {
        fn(this);
        for (const child of this.listChildren()) child.traverse(fn);
        return this;
      }
    };
    var Primitive = class Primitive2 extends ExtensibleProperty {
      /**********************************************************************************************
      * Constants.
      */
      /** Type of primitives to render. All valid values correspond to WebGL enums. */
      static Mode = {
        /**
        * Each vertex defines a single point primitive.
        * Sequence: {0}, {1}, {2}, ... {i}
        */
        POINTS: 0,
        /**
        * Each consecutive pair of vertices defines a single line primitive.
        * Sequence: {0,1}, {2,3}, {4,5}, ... {i, i+1}
        */
        LINES: 1,
        /**
        * Each vertex is connected to the next, and the last vertex is connected to the first,
        * forming a closed loop of line primitives.
        * Sequence: {0,1}, {1,2}, {2,3}, ... {i, i+1}, {n–1, 0}
        *
        * @deprecated See {@link https://github.com/KhronosGroup/glTF/issues/1883 KhronosGroup/glTF#1883}.
        */
        LINE_LOOP: 2,
        /**
        * Each vertex is connected to the next, forming a contiguous series of line primitives.
        * Sequence: {0,1}, {1,2}, {2,3}, ... {i, i+1}
        */
        LINE_STRIP: 3,
        /**
        * Each consecutive set of three vertices defines a single triangle primitive.
        * Sequence: {0,1,2}, {3,4,5}, {6,7,8}, ... {i, i+1, i+2}
        */
        TRIANGLES: 4,
        /**
        * Each vertex defines one triangle primitive, using the two vertices that follow it.
        * Sequence: {0,1,2}, {1,3,2}, {2,3,4}, ... {i, i+(1+i%2), i+(2–i%2)}
        */
        TRIANGLE_STRIP: 5,
        /**
        * Each consecutive pair of vertices defines a triangle primitive sharing a common vertex at index 0.
        * Sequence: {1,2,0}, {2,3,0}, {3,4,0}, ... {i, i+1, 0}
        *
        * @deprecated See {@link https://github.com/KhronosGroup/glTF/issues/1883 KhronosGroup/glTF#1883}.
        */
        TRIANGLE_FAN: 6
      };
      /**********************************************************************************************
      * Instance.
      */
      init() {
        this.propertyType = "Primitive";
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          mode: Primitive2.Mode.TRIANGLES,
          material: null,
          indices: null,
          attributes: new property_graph.RefMap(),
          targets: new property_graph.RefSet()
        });
      }
      /**********************************************************************************************
      * Primitive data.
      */
      /** Returns an {@link Accessor} with indices of vertices to be drawn. */
      getIndices() {
        return this.getRef("indices");
      }
      /**
      * Sets an {@link Accessor} with indices of vertices to be drawn. In `TRIANGLES` draw mode,
      * each set of three indices define a triangle. The front face has a counter-clockwise (CCW)
      * winding order.
      */
      setIndices(indices) {
        return this.setRef("indices", indices, { usage: "ELEMENT_ARRAY_BUFFER" });
      }
      /** Returns a vertex attribute as an {@link Accessor}. */
      getAttribute(semantic) {
        return this.getRefMap("attributes", semantic);
      }
      /**
      * Sets a vertex attribute to an {@link Accessor}. All attributes must have the same vertex
      * count.
      */
      setAttribute(semantic, accessor) {
        return this.setRefMap("attributes", semantic, accessor, { usage: "ARRAY_BUFFER" });
      }
      /**
      * Lists all vertex attribute {@link Accessor}s associated with the primitive, excluding any
      * attributes used for morph targets. For example, `[positionAccessor, normalAccessor,
      * uvAccessor]`. Order will be consistent with the order returned by {@link .listSemantics}().
      */
      listAttributes() {
        return this.listRefMapValues("attributes");
      }
      /**
      * Lists all vertex attribute semantics associated with the primitive, excluding any semantics
      * used for morph targets. For example, `['POSITION', 'NORMAL', 'TEXCOORD_0']`. Order will be
      * consistent with the order returned by {@link .listAttributes}().
      */
      listSemantics() {
        return this.listRefMapKeys("attributes");
      }
      /** Returns the material used to render the primitive. */
      getMaterial() {
        return this.getRef("material");
      }
      /** Sets the material used to render the primitive. */
      setMaterial(material) {
        return this.setRef("material", material);
      }
      /**********************************************************************************************
      * Mode.
      */
      /**
      * Returns the GPU draw mode (`TRIANGLES`, `LINES`, `POINTS`...) as a WebGL enum value.
      *
      * Reference:
      * - [glTF → `primitive.mode`](https://github.com/KhronosGroup/gltf/blob/main/specification/2.0/README.md#primitivemode)
      */
      getMode() {
        return this.get("mode");
      }
      /**
      * Sets the GPU draw mode (`TRIANGLES`, `LINES`, `POINTS`...) as a WebGL enum value.
      *
      * Reference:
      * - [glTF → `primitive.mode`](https://github.com/KhronosGroup/gltf/blob/main/specification/2.0/README.md#primitivemode)
      */
      setMode(mode) {
        return this.set("mode", mode);
      }
      /**********************************************************************************************
      * Morph targets.
      */
      /** Lists all morph targets associated with the primitive. */
      listTargets() {
        return this.listRefs("targets");
      }
      /**
      * Adds a morph target to the primitive. All primitives in the same mesh must have the same
      * number of targets.
      */
      addTarget(target) {
        return this.addRef("targets", target);
      }
      /**
      * Removes a morph target from the primitive. All primitives in the same mesh must have the same
      * number of targets.
      */
      removeTarget(target) {
        return this.removeRef("targets", target);
      }
    };
    var PrimitiveTarget = class extends Property {
      init() {
        this.propertyType = "PrimitiveTarget";
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), { attributes: new property_graph.RefMap() });
      }
      /** Returns a morph target vertex attribute as an {@link Accessor}. */
      getAttribute(semantic) {
        return this.getRefMap("attributes", semantic);
      }
      /**
      * Sets a morph target vertex attribute to an {@link Accessor}.
      */
      setAttribute(semantic, accessor) {
        return this.setRefMap("attributes", semantic, accessor, { usage: "ARRAY_BUFFER" });
      }
      /**
      * Lists all morph target vertex attribute {@link Accessor}s associated. Order will be
      * consistent with the order returned by {@link .listSemantics}().
      */
      listAttributes() {
        return this.listRefMapValues("attributes");
      }
      /**
      * Lists all morph target vertex attribute semantics associated. Order will be
      * consistent with the order returned by {@link .listAttributes}().
      */
      listSemantics() {
        return this.listRefMapKeys("attributes");
      }
    };
    var Scene = class extends ExtensibleProperty {
      init() {
        this.propertyType = "Scene";
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), { children: new property_graph.RefSet() });
      }
      copy(other, resolve = COPY_IDENTITY) {
        if (resolve === COPY_IDENTITY) throw new Error("Scene cannot be copied.");
        return super.copy(other, resolve);
      }
      /**
      * Adds a {@link Node} to the Scene.
      *
      * Requirements:
      *
      * 1. Nodes MAY be root children of multiple {@link Scene Scenes}
      * 2. Nodes MUST NOT be children of >1 Node
      * 3. Nodes MUST NOT be children of both Nodes and {@link Scene Scenes}
      *
      * The `addChild` method enforces these restrictions automatically, and will
      * remove the new child from previous parents where needed. This behavior
      * may change in future major releases of the library.
      */
      addChild(node) {
        const parentNode = node.getParentNode();
        if (parentNode) parentNode.removeChild(node);
        return this.addRef("children", node);
      }
      /** Removes a {@link Node} from the Scene. */
      removeChild(node) {
        return this.removeRef("children", node);
      }
      /**
      * Lists all direct child {@link Node Nodes} in the Scene. Indirect
      * descendants (children of children) are not returned, but may be
      * reached recursively or with {@link Scene.traverse} instead.
      */
      listChildren() {
        return this.listRefs("children");
      }
      /** Visits each {@link Node} in the Scene, including descendants, top-down. */
      traverse(fn) {
        for (const node of this.listChildren()) node.traverse(fn);
        return this;
      }
    };
    var Skin = class extends ExtensibleProperty {
      init() {
        this.propertyType = "Skin";
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          skeleton: null,
          inverseBindMatrices: null,
          joints: new property_graph.RefSet()
        });
      }
      /**
      * {@link Node} used as a skeleton root. The node must be the closest common root of the joints
      * hierarchy or a direct or indirect parent node of the closest common root.
      */
      getSkeleton() {
        return this.getRef("skeleton");
      }
      /**
      * {@link Node} used as a skeleton root. The node must be the closest common root of the joints
      * hierarchy or a direct or indirect parent node of the closest common root.
      */
      setSkeleton(skeleton) {
        return this.setRef("skeleton", skeleton);
      }
      /**
      * {@link Accessor} containing the floating-point 4x4 inverse-bind matrices. The default is
      * that each matrix is a 4x4 identity matrix, which implies that inverse-bind matrices were
      * pre-applied.
      */
      getInverseBindMatrices() {
        return this.getRef("inverseBindMatrices");
      }
      /**
      * {@link Accessor} containing the floating-point 4x4 inverse-bind matrices. The default is
      * that each matrix is a 4x4 identity matrix, which implies that inverse-bind matrices were
      * pre-applied.
      */
      setInverseBindMatrices(inverseBindMatrices) {
        return this.setRef("inverseBindMatrices", inverseBindMatrices, { usage: "INVERSE_BIND_MATRICES" });
      }
      /** Adds a joint {@link Node} to this {@link Skin}. */
      addJoint(joint) {
        return this.addRef("joints", joint);
      }
      /** Removes a joint {@link Node} from this {@link Skin}. */
      removeJoint(joint) {
        return this.removeRef("joints", joint);
      }
      /** Lists joints ({@link Node}s used as joints or bones) in this {@link Skin}. */
      listJoints() {
        return this.listRefs("joints");
      }
    };
    var Texture = class extends ExtensibleProperty {
      init() {
        this.propertyType = "Texture";
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          image: null,
          mimeType: "",
          uri: ""
        });
      }
      /**********************************************************************************************
      * MIME type / format.
      */
      /** Returns the MIME type for this texture ('image/jpeg' or 'image/png'). */
      getMimeType() {
        return this.get("mimeType") || ImageUtils.extensionToMimeType(FileUtils.extension(this.get("uri")));
      }
      /**
      * Sets the MIME type for this texture ('image/jpeg' or 'image/png'). If the texture does not
      * have a URI, a MIME type is required for correct export.
      */
      setMimeType(mimeType) {
        return this.set("mimeType", mimeType);
      }
      /**********************************************************************************************
      * URI / filename.
      */
      /** Returns the URI (e.g. 'path/to/file.png') for this texture. */
      getURI() {
        return this.get("uri");
      }
      /**
      * Sets the URI (e.g. 'path/to/file.png') for this texture. If the texture does not have a MIME
      * type, a URI is required for correct export.
      */
      setURI(uri) {
        this.set("uri", uri);
        const mimeType = ImageUtils.extensionToMimeType(FileUtils.extension(uri));
        if (mimeType) this.set("mimeType", mimeType);
        return this;
      }
      /**********************************************************************************************
      * Image data.
      */
      /** Returns the raw image data for this texture. */
      getImage() {
        return this.get("image");
      }
      /** Sets the raw image data for this texture. */
      setImage(image) {
        return this.set("image", BufferUtils.assertView(image));
      }
      /** Returns the size, in pixels, of this texture. */
      getSize() {
        const image = this.get("image");
        if (!image) return null;
        return ImageUtils.getSize(image, this.getMimeType());
      }
    };
    var Root = class extends ExtensibleProperty {
      _extensions = /* @__PURE__ */ new Set();
      init() {
        this.propertyType = "Root";
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          asset: {
            generator: `glTF-Transform ${VERSION}`,
            version: "2.0"
          },
          defaultScene: null,
          accessors: new property_graph.RefSet(),
          animations: new property_graph.RefSet(),
          buffers: new property_graph.RefSet(),
          cameras: new property_graph.RefSet(),
          materials: new property_graph.RefSet(),
          meshes: new property_graph.RefSet(),
          nodes: new property_graph.RefSet(),
          scenes: new property_graph.RefSet(),
          skins: new property_graph.RefSet(),
          textures: new property_graph.RefSet()
        });
      }
      /** @internal */
      constructor(graph) {
        super(graph);
        graph.addEventListener("node:create", (event) => {
          this._addChildOfRoot(event.target);
        });
      }
      clone() {
        throw new Error("Root cannot be cloned.");
      }
      copy(other, resolve = COPY_IDENTITY) {
        if (resolve === COPY_IDENTITY) throw new Error("Root cannot be copied.");
        this.set("asset", { ...other.get("asset") });
        this.setName(other.getName());
        this.setExtras({ ...other.getExtras() });
        this.setDefaultScene(other.getDefaultScene() ? resolve(other.getDefaultScene()) : null);
        for (const extensionName of other.listRefMapKeys("extensions")) {
          const otherExtension = other.getExtension(extensionName);
          this.setExtension(extensionName, resolve(otherExtension));
        }
        return this;
      }
      _addChildOfRoot(child) {
        if (child instanceof Scene) this.addRef("scenes", child);
        else if (child instanceof Node) this.addRef("nodes", child);
        else if (child instanceof Camera) this.addRef("cameras", child);
        else if (child instanceof Skin) this.addRef("skins", child);
        else if (child instanceof Mesh) this.addRef("meshes", child);
        else if (child instanceof Material) this.addRef("materials", child);
        else if (child instanceof Texture) this.addRef("textures", child);
        else if (child instanceof Animation) this.addRef("animations", child);
        else if (child instanceof Accessor) this.addRef("accessors", child);
        else if (child instanceof Buffer$1) this.addRef("buffers", child);
        return this;
      }
      /**
      * Returns the `asset` object, which specifies the target glTF version of the asset. Additional
      * metadata can be stored in optional properties such as `generator` or `copyright`.
      *
      * Reference: [glTF → Asset](https://github.com/KhronosGroup/gltf/blob/main/specification/2.0/README.md#asset)
      */
      getAsset() {
        return this.get("asset");
      }
      /**********************************************************************************************
      * Extensions.
      */
      /** Lists all {@link Extension Extensions} enabled for this root. */
      listExtensionsUsed() {
        return Array.from(this._extensions);
      }
      /** Lists all {@link Extension Extensions} enabled and required for this root. */
      listExtensionsRequired() {
        return this.listExtensionsUsed().filter((extension) => extension.isRequired());
      }
      /** @internal */
      _enableExtension(extension) {
        this._extensions.add(extension);
        return this;
      }
      /** @internal */
      _disableExtension(extension) {
        this._extensions.delete(extension);
        return this;
      }
      /**********************************************************************************************
      * Properties.
      */
      /** Lists all {@link Scene} properties associated with this root. */
      listScenes() {
        return this.listRefs("scenes");
      }
      /** Default {@link Scene} associated with this root. */
      setDefaultScene(defaultScene) {
        return this.setRef("defaultScene", defaultScene);
      }
      /** Default {@link Scene} associated with this root. */
      getDefaultScene() {
        return this.getRef("defaultScene");
      }
      /** Lists all {@link Node} properties associated with this root. */
      listNodes() {
        return this.listRefs("nodes");
      }
      /** Lists all {@link Camera} properties associated with this root. */
      listCameras() {
        return this.listRefs("cameras");
      }
      /** Lists all {@link Skin} properties associated with this root. */
      listSkins() {
        return this.listRefs("skins");
      }
      /** Lists all {@link Mesh} properties associated with this root. */
      listMeshes() {
        return this.listRefs("meshes");
      }
      /** Lists all {@link Material} properties associated with this root. */
      listMaterials() {
        return this.listRefs("materials");
      }
      /** Lists all {@link Texture} properties associated with this root. */
      listTextures() {
        return this.listRefs("textures");
      }
      /** Lists all {@link Animation} properties associated with this root. */
      listAnimations() {
        return this.listRefs("animations");
      }
      /** Lists all {@link Accessor} properties associated with this root. */
      listAccessors() {
        return this.listRefs("accessors");
      }
      /** Lists all {@link Buffer} properties associated with this root. */
      listBuffers() {
        return this.listRefs("buffers");
      }
    };
    var Document = class Document2 {
      _graph = new property_graph.Graph();
      _root = new Root(this._graph);
      _logger = Logger.DEFAULT_INSTANCE;
      /**
      * Enables lookup of a Document from its Graph. For internal use, only.
      * @internal
      * @experimental
      */
      static _GRAPH_DOCUMENTS = /* @__PURE__ */ new WeakMap();
      /**
      * Returns the Document associated with a given Graph, if any.
      * @hidden
      * @experimental
      */
      static fromGraph(graph) {
        return Document2._GRAPH_DOCUMENTS.get(graph) || null;
      }
      /** Creates a new Document, representing an empty glTF asset. */
      constructor() {
        Document2._GRAPH_DOCUMENTS.set(this._graph, this);
      }
      /** Returns the glTF {@link Root} property. */
      getRoot() {
        return this._root;
      }
      /**
      * Returns the {@link Graph} representing connectivity of resources within this document.
      * @hidden
      */
      getGraph() {
        return this._graph;
      }
      /** Returns the {@link Logger} instance used for any operations performed on this document. */
      getLogger() {
        return this._logger;
      }
      /**
      * Overrides the {@link Logger} instance used for any operations performed on this document.
      *
      * Usage:
      *
      * ```ts
      * doc
      * 	.setLogger(new Logger(Logger.Verbosity.SILENT))
      * 	.transform(dedup(), weld());
      * ```
      */
      setLogger(logger) {
        this._logger = logger;
        return this;
      }
      /**
      * Clones this Document, copying all resources within it.
      * @deprecated Use 'cloneDocument(document)' from '@gltf-transform/functions'.
      * @hidden
      * @internal
      */
      clone() {
        throw new Error(`Use 'cloneDocument(source)' from '@gltf-transform/functions'.`);
      }
      /**
      * Merges the content of another Document into this one, without affecting the original.
      * @deprecated Use 'mergeDocuments(target, source)' from '@gltf-transform/functions'.
      * @hidden
      * @internal
      */
      merge(_other) {
        throw new Error(`Use 'mergeDocuments(target, source)' from '@gltf-transform/functions'.`);
      }
      /**
      * Applies a series of modifications to this document. Each transformation is asynchronous,
      * takes the {@link Document} as input, and returns nothing. Transforms are applied in the
      * order given, which may affect the final result.
      *
      * Usage:
      *
      * ```ts
      * await doc.transform(
      * 	dedup(),
      * 	prune()
      * );
      * ```
      *
      * @param transforms List of synchronous transformation functions to apply.
      */
      async transform(...transforms) {
        const stack = transforms.map((fn) => fn.name);
        for (const transform of transforms) await transform(this, { stack });
        return this;
      }
      /**********************************************************************************************
      * Extension management methods.
      */
      /**
      * Returns true if an {@link Extension} with the given name exists on the document, otherwise false.
      */
      hasExtension(extensionName) {
        return this.getRoot().listExtensionsUsed().some((ext) => ext.extensionName === extensionName);
      }
      /**
      * Creates a new {@link Extension}, for the extension type of the given constructor. If the
      * extension is already enabled for this Document, the previous Extension reference is reused.
      */
      createExtension(ctor) {
        const extensionName = ctor.EXTENSION_NAME;
        return this.getRoot().listExtensionsUsed().find((ext) => ext.extensionName === extensionName) || new ctor(this);
      }
      /**
      * Disables and removes an {@link Extension} from the Document. If no Extension exists with
      * the given name, this method has no effect.
      */
      disposeExtension(extensionName) {
        const extension = this.getRoot().listExtensionsUsed().find((ext) => ext.extensionName === extensionName);
        if (extension) extension.dispose();
      }
      /**********************************************************************************************
      * Property factory methods.
      */
      /** Creates a new {@link Scene} attached to this document's {@link Root}. */
      createScene(name = "") {
        return new Scene(this._graph, name);
      }
      /** Creates a new {@link Node} attached to this document's {@link Root}. */
      createNode(name = "") {
        return new Node(this._graph, name);
      }
      /** Creates a new {@link Camera} attached to this document's {@link Root}. */
      createCamera(name = "") {
        return new Camera(this._graph, name);
      }
      /** Creates a new {@link Skin} attached to this document's {@link Root}. */
      createSkin(name = "") {
        return new Skin(this._graph, name);
      }
      /** Creates a new {@link Mesh} attached to this document's {@link Root}. */
      createMesh(name = "") {
        return new Mesh(this._graph, name);
      }
      /**
      * Creates a new {@link Primitive}. Primitives must be attached to a {@link Mesh}
      * for use and export; they are not otherwise associated with a {@link Root}.
      */
      createPrimitive() {
        return new Primitive(this._graph);
      }
      /**
      * Creates a new {@link PrimitiveTarget}, or morph target. Targets must be attached to a
      * {@link Primitive} for use and export; they are not otherwise associated with a {@link Root}.
      */
      createPrimitiveTarget(name = "") {
        return new PrimitiveTarget(this._graph, name);
      }
      /** Creates a new {@link Material} attached to this document's {@link Root}. */
      createMaterial(name = "") {
        return new Material(this._graph, name);
      }
      /** Creates a new {@link Texture} attached to this document's {@link Root}. */
      createTexture(name = "") {
        return new Texture(this._graph, name);
      }
      /** Creates a new {@link Animation} attached to this document's {@link Root}. */
      createAnimation(name = "") {
        return new Animation(this._graph, name);
      }
      /**
      * Creates a new {@link AnimationChannel}. Channels must be attached to an {@link Animation}
      * for use and export; they are not otherwise associated with a {@link Root}.
      */
      createAnimationChannel(name = "") {
        return new AnimationChannel(this._graph, name);
      }
      /**
      * Creates a new {@link AnimationSampler}. Samplers must be attached to an {@link Animation}
      * for use and export; they are not otherwise associated with a {@link Root}.
      */
      createAnimationSampler(name = "") {
        return new AnimationSampler(this._graph, name);
      }
      /** Creates a new {@link Accessor} attached to this document's {@link Root}. */
      createAccessor(name = "", buffer = null) {
        if (!buffer) buffer = this.getRoot().listBuffers()[0];
        return new Accessor(this._graph, name).setBuffer(buffer);
      }
      /** Creates a new {@link Buffer} attached to this document's {@link Root}. */
      createBuffer(name = "") {
        return new Buffer$1(this._graph, name);
      }
    };
    var Extension = class {
      /** Official name of the extension. */
      static EXTENSION_NAME;
      /** Official name of the extension. */
      extensionName = "";
      /**
      * Before reading, extension should be called for these {@link Property} types. *Most
      * extensions don't need to implement this.*
      * @hidden
      */
      prereadTypes = [];
      /**
      * Before writing, extension should be called for these {@link Property} types. *Most
      * extensions don't need to implement this.*
      * @hidden
      */
      prewriteTypes = [];
      /** @hidden Dependency IDs needed to read this extension, to be installed before I/O. */
      readDependencies = [];
      /** @hidden Dependency IDs needed to write this extension, to be installed before I/O. */
      writeDependencies = [];
      /** @hidden */
      document;
      /** @hidden */
      required = false;
      /** @hidden */
      properties = /* @__PURE__ */ new Set();
      /** @hidden */
      _listener;
      /** @hidden */
      constructor(document2) {
        this.document = document2;
        document2.getRoot()._enableExtension(this);
        this._listener = (_event) => {
          const event = _event;
          const target = event.target;
          if (target instanceof ExtensionProperty && target.extensionName === this.extensionName) {
            if (event.type === "node:create") this._addExtensionProperty(target);
            if (event.type === "node:dispose") this._removeExtensionProperty(target);
          }
        };
        const graph = document2.getGraph();
        graph.addEventListener("node:create", this._listener);
        graph.addEventListener("node:dispose", this._listener);
      }
      /** Disables and removes the extension from the Document. */
      dispose() {
        this.document.getRoot()._disableExtension(this);
        const graph = this.document.getGraph();
        graph.removeEventListener("node:create", this._listener);
        graph.removeEventListener("node:dispose", this._listener);
        for (const property of this.properties) property.dispose();
      }
      /** @hidden Performs first-time setup for the extension. Must be idempotent. */
      static register() {
      }
      /**
      * Indicates to the client whether it is OK to load the asset when this extension is not
      * recognized. Optional extensions are generally preferred, if there is not a good reason
      * to require a client to completely fail when an extension isn't known.
      */
      isRequired() {
        return this.required;
      }
      /**
      * Indicates to the client whether it is OK to load the asset when this extension is not
      * recognized. Optional extensions are generally preferred, if there is not a good reason
      * to require a client to completely fail when an extension isn't known.
      */
      setRequired(required) {
        this.required = required;
        return this;
      }
      /**
      * Lists all {@link ExtensionProperty} instances associated with, or created by, this
      * extension. Includes only instances that are attached to the Document's graph; detached
      * instances will be excluded.
      */
      listProperties() {
        return Array.from(this.properties);
      }
      /**********************************************************************************************
      * ExtensionProperty management.
      */
      /** @internal */
      _addExtensionProperty(property) {
        this.properties.add(property);
        return this;
      }
      /** @internal */
      _removeExtensionProperty(property) {
        this.properties.delete(property);
        return this;
      }
      /**********************************************************************************************
      * I/O implementation.
      */
      /** @hidden Installs dependencies required by the extension. */
      install(_key, _dependency) {
        return this;
      }
      /**
      * Used by the {@link PlatformIO} utilities when reading a glTF asset. This method may
      * optionally be implemented by an extension, and should then support any property type
      * declared by the Extension's {@link Extension.prereadTypes} list. The Extension will
      * be given a ReaderContext instance, and is expected to update either the context or its
      * {@link JSONDocument} with resources known to the Extension. *Most extensions don't need to
      * implement this.*
      * @hidden
      */
      preread(_readerContext, _propertyType) {
        return this;
      }
      /**
      * Used by the {@link PlatformIO} utilities when writing a glTF asset. This method may
      * optionally be implemented by an extension, and should then support any property type
      * declared by the Extension's {@link Extension.prewriteTypes} list. The Extension will
      * be given a WriterContext instance, and is expected to update either the context or its
      * {@link JSONDocument} with resources known to the Extension. *Most extensions don't need to
      * implement this.*
      * @hidden
      */
      prewrite(_writerContext, _propertyType) {
        return this;
      }
    };
    var ReaderContext = class {
      jsonDoc;
      buffers = [];
      bufferViews = [];
      bufferViewBuffers = [];
      accessors = [];
      textures = [];
      textureInfos = /* @__PURE__ */ new Map();
      materials = [];
      meshes = [];
      cameras = [];
      nodes = [];
      skins = [];
      animations = [];
      scenes = [];
      constructor(jsonDoc) {
        this.jsonDoc = jsonDoc;
      }
      setTextureInfo(textureInfo, textureInfoDef) {
        this.textureInfos.set(textureInfo, textureInfoDef);
        if (textureInfoDef.texCoord !== void 0) textureInfo.setTexCoord(textureInfoDef.texCoord);
        if (textureInfoDef.extras !== void 0) textureInfo.setExtras(textureInfoDef.extras);
        const textureDef = this.jsonDoc.json.textures[textureInfoDef.index];
        if (textureDef.sampler === void 0) return;
        const samplerDef = this.jsonDoc.json.samplers[textureDef.sampler];
        if (samplerDef.magFilter !== void 0) textureInfo.setMagFilter(samplerDef.magFilter);
        if (samplerDef.minFilter !== void 0) textureInfo.setMinFilter(samplerDef.minFilter);
        if (samplerDef.wrapS !== void 0) textureInfo.setWrapS(samplerDef.wrapS);
        if (samplerDef.wrapT !== void 0) textureInfo.setWrapT(samplerDef.wrapT);
      }
    };
    var DEFAULT_OPTIONS = {
      logger: Logger.DEFAULT_INSTANCE,
      extensions: [],
      dependencies: {}
    };
    var SUPPORTED_PREREAD_TYPES = /* @__PURE__ */ new Set([
      "Buffer",
      "Texture",
      "Material",
      "Mesh",
      "Primitive",
      "Node",
      "Scene"
    ]);
    var GLTFReader = class {
      static read(jsonDoc, _options = DEFAULT_OPTIONS) {
        const options = {
          ...DEFAULT_OPTIONS,
          ..._options
        };
        const { json } = jsonDoc;
        const document2 = new Document().setLogger(options.logger);
        this.validate(jsonDoc, options);
        const context = new ReaderContext(jsonDoc);
        const assetDef = json.asset;
        const asset = document2.getRoot().getAsset();
        if (assetDef.copyright) asset.copyright = assetDef.copyright;
        if (assetDef.extras) asset.extras = assetDef.extras;
        if (json.extras !== void 0) document2.getRoot().setExtras({ ...json.extras });
        const extensionsUsed = json.extensionsUsed || [];
        const extensionsRequired = json.extensionsRequired || [];
        options.extensions.sort((a, b) => a.EXTENSION_NAME > b.EXTENSION_NAME ? 1 : -1);
        for (const Extension2 of options.extensions) if (extensionsUsed.includes(Extension2.EXTENSION_NAME)) {
          const extension = document2.createExtension(Extension2).setRequired(extensionsRequired.includes(Extension2.EXTENSION_NAME));
          const unsupportedHooks = extension.prereadTypes.filter((type) => !SUPPORTED_PREREAD_TYPES.has(type));
          if (unsupportedHooks.length) options.logger.warn(`Preread hooks for some types (${unsupportedHooks.join()}), requested by extension ${extension.extensionName}, are unsupported. Please file an issue or a PR.`);
          for (const key of extension.readDependencies) extension.install(key, options.dependencies[key]);
        }
        const bufferDefs = json.buffers || [];
        document2.getRoot().listExtensionsUsed().filter((extension) => extension.prereadTypes.includes("Buffer")).forEach((extension) => extension.preread(context, "Buffer"));
        context.buffers = bufferDefs.map((bufferDef) => {
          const buffer = document2.createBuffer(bufferDef.name);
          if (bufferDef.extras) buffer.setExtras(bufferDef.extras);
          if (bufferDef.uri && bufferDef.uri.indexOf("__") !== 0) buffer.setURI(bufferDef.uri);
          return buffer;
        });
        context.bufferViewBuffers = (json.bufferViews || []).map((bufferViewDef, index) => {
          if (!context.bufferViews[index]) {
            const bufferDef = jsonDoc.json.buffers[bufferViewDef.buffer];
            const bufferData = bufferDef.uri ? jsonDoc.resources[bufferDef.uri] : jsonDoc.resources[GLB_BUFFER];
            const byteOffset = bufferViewDef.byteOffset || 0;
            context.bufferViews[index] = BufferUtils.toView(bufferData, byteOffset, bufferViewDef.byteLength);
          }
          return context.buffers[bufferViewDef.buffer];
        });
        const accessorDefs = json.accessors || [];
        context.accessors = accessorDefs.map((accessorDef) => {
          const buffer = context.bufferViewBuffers[accessorDef.bufferView];
          const accessor = document2.createAccessor(accessorDef.name, buffer).setType(accessorDef.type);
          if (accessorDef.extras) accessor.setExtras(accessorDef.extras);
          if (accessorDef.normalized !== void 0) accessor.setNormalized(accessorDef.normalized);
          if (accessorDef.bufferView === void 0) return accessor;
          accessor.setArray(getAccessorArray(accessorDef, context));
          return accessor;
        });
        const imageDefs = json.images || [];
        const textureDefs = json.textures || [];
        document2.getRoot().listExtensionsUsed().filter((extension) => extension.prereadTypes.includes("Texture")).forEach((extension) => extension.preread(context, "Texture"));
        context.textures = imageDefs.map((imageDef) => {
          const texture = document2.createTexture(imageDef.name);
          if (imageDef.extras) texture.setExtras(imageDef.extras);
          if (imageDef.bufferView !== void 0) {
            const bufferViewDef = json.bufferViews[imageDef.bufferView];
            const bufferDef = jsonDoc.json.buffers[bufferViewDef.buffer];
            const bufferData = bufferDef.uri ? jsonDoc.resources[bufferDef.uri] : jsonDoc.resources[GLB_BUFFER];
            const byteOffset = bufferViewDef.byteOffset || 0;
            const byteLength = bufferViewDef.byteLength;
            const imageData = bufferData.slice(byteOffset, byteOffset + byteLength);
            texture.setImage(imageData);
          } else if (imageDef.uri !== void 0) {
            texture.setImage(jsonDoc.resources[imageDef.uri]);
            if (imageDef.uri.indexOf("__") !== 0) texture.setURI(imageDef.uri);
          }
          if (imageDef.mimeType !== void 0) texture.setMimeType(imageDef.mimeType);
          else if (imageDef.uri) {
            const extension = FileUtils.extension(imageDef.uri);
            texture.setMimeType(ImageUtils.extensionToMimeType(extension));
          }
          return texture;
        });
        document2.getRoot().listExtensionsUsed().filter((extension) => extension.prereadTypes.includes("Material")).forEach((extension) => extension.preread(context, "Material"));
        context.materials = (json.materials || []).map((materialDef) => {
          const material = document2.createMaterial(materialDef.name);
          if (materialDef.extras) material.setExtras(materialDef.extras);
          if (materialDef.alphaMode !== void 0) material.setAlphaMode(materialDef.alphaMode);
          if (materialDef.alphaCutoff !== void 0) material.setAlphaCutoff(materialDef.alphaCutoff);
          if (materialDef.doubleSided !== void 0) material.setDoubleSided(materialDef.doubleSided);
          const pbrDef = materialDef.pbrMetallicRoughness || {};
          if (pbrDef.baseColorFactor !== void 0) material.setBaseColorFactor(pbrDef.baseColorFactor);
          if (materialDef.emissiveFactor !== void 0) material.setEmissiveFactor(materialDef.emissiveFactor);
          if (pbrDef.metallicFactor !== void 0) material.setMetallicFactor(pbrDef.metallicFactor);
          if (pbrDef.roughnessFactor !== void 0) material.setRoughnessFactor(pbrDef.roughnessFactor);
          if (pbrDef.baseColorTexture !== void 0) {
            const textureInfoDef = pbrDef.baseColorTexture;
            const texture = context.textures[textureDefs[textureInfoDef.index].source];
            material.setBaseColorTexture(texture);
            context.setTextureInfo(material.getBaseColorTextureInfo(), textureInfoDef);
          }
          if (materialDef.emissiveTexture !== void 0) {
            const textureInfoDef = materialDef.emissiveTexture;
            const texture = context.textures[textureDefs[textureInfoDef.index].source];
            material.setEmissiveTexture(texture);
            context.setTextureInfo(material.getEmissiveTextureInfo(), textureInfoDef);
          }
          if (materialDef.normalTexture !== void 0) {
            const textureInfoDef = materialDef.normalTexture;
            const texture = context.textures[textureDefs[textureInfoDef.index].source];
            material.setNormalTexture(texture);
            context.setTextureInfo(material.getNormalTextureInfo(), textureInfoDef);
            if (materialDef.normalTexture.scale !== void 0) material.setNormalScale(materialDef.normalTexture.scale);
          }
          if (materialDef.occlusionTexture !== void 0) {
            const textureInfoDef = materialDef.occlusionTexture;
            const texture = context.textures[textureDefs[textureInfoDef.index].source];
            material.setOcclusionTexture(texture);
            context.setTextureInfo(material.getOcclusionTextureInfo(), textureInfoDef);
            if (materialDef.occlusionTexture.strength !== void 0) material.setOcclusionStrength(materialDef.occlusionTexture.strength);
          }
          if (pbrDef.metallicRoughnessTexture !== void 0) {
            const textureInfoDef = pbrDef.metallicRoughnessTexture;
            const texture = context.textures[textureDefs[textureInfoDef.index].source];
            material.setMetallicRoughnessTexture(texture);
            context.setTextureInfo(material.getMetallicRoughnessTextureInfo(), textureInfoDef);
          }
          return material;
        });
        document2.getRoot().listExtensionsUsed().filter((extension) => extension.prereadTypes.includes("Mesh")).forEach((extension) => extension.preread(context, "Mesh"));
        const meshDefs = json.meshes || [];
        document2.getRoot().listExtensionsUsed().filter((extension) => extension.prereadTypes.includes("Primitive")).forEach((extension) => extension.preread(context, "Primitive"));
        context.meshes = meshDefs.map((meshDef) => {
          const mesh = document2.createMesh(meshDef.name);
          if (meshDef.extras) mesh.setExtras(meshDef.extras);
          if (meshDef.weights !== void 0) mesh.setWeights(meshDef.weights);
          (meshDef.primitives || []).forEach((primitiveDef) => {
            const primitive = document2.createPrimitive();
            if (primitiveDef.extras) primitive.setExtras(primitiveDef.extras);
            if (primitiveDef.material !== void 0) primitive.setMaterial(context.materials[primitiveDef.material]);
            if (primitiveDef.mode !== void 0) primitive.setMode(primitiveDef.mode);
            for (const [semantic, index] of Object.entries(primitiveDef.attributes || {})) primitive.setAttribute(semantic, context.accessors[index]);
            if (primitiveDef.indices !== void 0) primitive.setIndices(context.accessors[primitiveDef.indices]);
            const targetNames = meshDef.extras && meshDef.extras.targetNames || [];
            (primitiveDef.targets || []).forEach((targetDef, targetIndex) => {
              const targetName = targetNames[targetIndex] || targetIndex.toString();
              const target = document2.createPrimitiveTarget(targetName);
              for (const [semantic, accessorIndex] of Object.entries(targetDef)) target.setAttribute(semantic, context.accessors[accessorIndex]);
              primitive.addTarget(target);
            });
            mesh.addPrimitive(primitive);
          });
          return mesh;
        });
        context.cameras = (json.cameras || []).map((cameraDef) => {
          const camera = document2.createCamera(cameraDef.name).setType(cameraDef.type);
          if (cameraDef.extras) camera.setExtras(cameraDef.extras);
          if (cameraDef.type === Camera.Type.PERSPECTIVE) {
            const perspectiveDef = cameraDef.perspective;
            camera.setYFov(perspectiveDef.yfov);
            camera.setZNear(perspectiveDef.znear);
            if (perspectiveDef.zfar !== void 0) camera.setZFar(perspectiveDef.zfar);
            if (perspectiveDef.aspectRatio !== void 0) camera.setAspectRatio(perspectiveDef.aspectRatio);
          } else {
            const orthoDef = cameraDef.orthographic;
            camera.setZNear(orthoDef.znear).setZFar(orthoDef.zfar).setXMag(orthoDef.xmag).setYMag(orthoDef.ymag);
          }
          return camera;
        });
        const nodeDefs = json.nodes || [];
        document2.getRoot().listExtensionsUsed().filter((extension) => extension.prereadTypes.includes("Node")).forEach((extension) => extension.preread(context, "Node"));
        context.nodes = nodeDefs.map((nodeDef) => {
          const node = document2.createNode(nodeDef.name);
          if (nodeDef.extras) node.setExtras(nodeDef.extras);
          if (nodeDef.translation !== void 0) node.setTranslation(nodeDef.translation);
          if (nodeDef.rotation !== void 0) node.setRotation(nodeDef.rotation);
          if (nodeDef.scale !== void 0) node.setScale(nodeDef.scale);
          if (nodeDef.matrix !== void 0) {
            const translation = [
              0,
              0,
              0
            ];
            const rotation = [
              0,
              0,
              0,
              1
            ];
            const scale = [
              1,
              1,
              1
            ];
            MathUtils2.decompose(nodeDef.matrix, translation, rotation, scale);
            node.setTranslation(translation);
            node.setRotation(rotation);
            node.setScale(scale);
          }
          if (nodeDef.weights !== void 0) node.setWeights(nodeDef.weights);
          return node;
        });
        context.skins = (json.skins || []).map((skinDef) => {
          const skin = document2.createSkin(skinDef.name);
          if (skinDef.extras) skin.setExtras(skinDef.extras);
          if (skinDef.inverseBindMatrices !== void 0) skin.setInverseBindMatrices(context.accessors[skinDef.inverseBindMatrices]);
          if (skinDef.skeleton !== void 0) skin.setSkeleton(context.nodes[skinDef.skeleton]);
          for (const nodeIndex of skinDef.joints) skin.addJoint(context.nodes[nodeIndex]);
          return skin;
        });
        nodeDefs.map((nodeDef, nodeIndex) => {
          const node = context.nodes[nodeIndex];
          (nodeDef.children || []).forEach((childIndex) => node.addChild(context.nodes[childIndex]));
          if (nodeDef.mesh !== void 0) node.setMesh(context.meshes[nodeDef.mesh]);
          if (nodeDef.camera !== void 0) node.setCamera(context.cameras[nodeDef.camera]);
          if (nodeDef.skin !== void 0) node.setSkin(context.skins[nodeDef.skin]);
        });
        context.animations = (json.animations || []).map((animationDef) => {
          const animation = document2.createAnimation(animationDef.name);
          if (animationDef.extras) animation.setExtras(animationDef.extras);
          const samplers = (animationDef.samplers || []).map((samplerDef) => {
            const sampler = document2.createAnimationSampler().setInput(context.accessors[samplerDef.input]).setOutput(context.accessors[samplerDef.output]).setInterpolation(samplerDef.interpolation || AnimationSampler.Interpolation.LINEAR);
            if (samplerDef.extras) sampler.setExtras(samplerDef.extras);
            animation.addSampler(sampler);
            return sampler;
          });
          (animationDef.channels || []).forEach((channelDef) => {
            const channel = document2.createAnimationChannel().setSampler(samplers[channelDef.sampler]).setTargetPath(channelDef.target.path);
            if (channelDef.target.node !== void 0) channel.setTargetNode(context.nodes[channelDef.target.node]);
            if (channelDef.extras) channel.setExtras(channelDef.extras);
            animation.addChannel(channel);
          });
          return animation;
        });
        const sceneDefs = json.scenes || [];
        document2.getRoot().listExtensionsUsed().filter((extension) => extension.prereadTypes.includes("Scene")).forEach((extension) => extension.preread(context, "Scene"));
        context.scenes = sceneDefs.map((sceneDef) => {
          const scene = document2.createScene(sceneDef.name);
          if (sceneDef.extras) scene.setExtras(sceneDef.extras);
          (sceneDef.nodes || []).map((nodeIndex) => context.nodes[nodeIndex]).forEach((node) => scene.addChild(node));
          return scene;
        });
        if (json.scene !== void 0) document2.getRoot().setDefaultScene(context.scenes[json.scene]);
        document2.getRoot().listExtensionsUsed().forEach((extension) => extension.read(context));
        accessorDefs.forEach((accessorDef, index) => {
          const accessor = context.accessors[index];
          const hasSparseValues = !!accessorDef.sparse;
          const isZeroFilled = !accessorDef.bufferView && !accessor.getArray();
          if (hasSparseValues || isZeroFilled) accessor.setSparse(true).setArray(getSparseArray(accessorDef, context));
        });
        return document2;
      }
      static validate(jsonDoc, options) {
        const json = jsonDoc.json;
        if (json.asset.version !== "2.0") throw new Error(`Unsupported glTF version, "${json.asset.version}".`);
        if (json.extensionsRequired) {
          for (const extensionName of json.extensionsRequired) if (!options.extensions.find((extension) => extension.EXTENSION_NAME === extensionName)) throw new Error(`Missing required extension, "${extensionName}".`);
        }
        if (json.extensionsUsed) {
          for (const extensionName of json.extensionsUsed) if (!options.extensions.find((extension) => extension.EXTENSION_NAME === extensionName)) options.logger.warn(`Missing optional extension, "${extensionName}".`);
        }
      }
    };
    function getInterleavedArray(accessorDef, context) {
      const jsonDoc = context.jsonDoc;
      const bufferView = context.bufferViews[accessorDef.bufferView];
      const bufferViewDef = jsonDoc.json.bufferViews[accessorDef.bufferView];
      const TypedArray = ComponentTypeToTypedArray[accessorDef.componentType];
      const elementSize = Accessor.getElementSize(accessorDef.type);
      const componentSize = TypedArray.BYTES_PER_ELEMENT;
      const accessorByteOffset = accessorDef.byteOffset || 0;
      const array = new TypedArray(accessorDef.count * elementSize);
      const view = new DataView(bufferView.buffer, bufferView.byteOffset, bufferView.byteLength);
      const byteStride = bufferViewDef.byteStride;
      for (let i = 0; i < accessorDef.count; i++) for (let j = 0; j < elementSize; j++) {
        const byteOffset = accessorByteOffset + i * byteStride + j * componentSize;
        let value;
        switch (accessorDef.componentType) {
          case Accessor.ComponentType.FLOAT:
            value = view.getFloat32(byteOffset, true);
            break;
          case Accessor.ComponentType.UNSIGNED_INT:
            value = view.getUint32(byteOffset, true);
            break;
          case Accessor.ComponentType.UNSIGNED_SHORT:
            value = view.getUint16(byteOffset, true);
            break;
          case Accessor.ComponentType.UNSIGNED_BYTE:
            value = view.getUint8(byteOffset);
            break;
          case Accessor.ComponentType.SHORT:
            value = view.getInt16(byteOffset, true);
            break;
          case Accessor.ComponentType.BYTE:
            value = view.getInt8(byteOffset);
            break;
          case Accessor.ComponentType.FLOAT16:
            value = view.getFloat16(byteOffset, true);
            break;
          case Accessor.ComponentType.FLOAT64:
            value = view.getFloat64(byteOffset, true);
            break;
          default:
            throw new Error(`Unexpected componentType "${accessorDef.componentType}".`);
        }
        array[i * elementSize + j] = value;
      }
      return array;
    }
    function getAccessorArray(accessorDef, context) {
      const jsonDoc = context.jsonDoc;
      const bufferView = context.bufferViews[accessorDef.bufferView];
      const bufferViewDef = jsonDoc.json.bufferViews[accessorDef.bufferView];
      const TypedArray = ComponentTypeToTypedArray[accessorDef.componentType];
      const elementSize = Accessor.getElementSize(accessorDef.type);
      const componentSize = TypedArray.BYTES_PER_ELEMENT;
      const elementStride = elementSize * componentSize;
      if (bufferViewDef.byteStride !== void 0 && bufferViewDef.byteStride !== elementStride) return getInterleavedArray(accessorDef, context);
      const byteOffset = bufferView.byteOffset + (accessorDef.byteOffset || 0);
      const byteLength = accessorDef.count * elementSize * componentSize;
      return new TypedArray(bufferView.buffer.slice(byteOffset, byteOffset + byteLength));
    }
    function getSparseArray(accessorDef, context) {
      const TypedArray = ComponentTypeToTypedArray[accessorDef.componentType];
      const elementSize = Accessor.getElementSize(accessorDef.type);
      let array;
      if (accessorDef.bufferView !== void 0) array = getAccessorArray(accessorDef, context);
      else array = new TypedArray(accessorDef.count * elementSize);
      const sparseDef = accessorDef.sparse;
      if (!sparseDef) return array;
      const count = sparseDef.count;
      const indicesDef = {
        ...accessorDef,
        ...sparseDef.indices,
        count,
        type: "SCALAR"
      };
      const valuesDef = {
        ...accessorDef,
        ...sparseDef.values,
        count
      };
      const indices = getAccessorArray(indicesDef, context);
      const values = getAccessorArray(valuesDef, context);
      for (let i = 0; i < indicesDef.count; i++) for (let j = 0; j < elementSize; j++) array[indices[i] * elementSize + j] = values[i * elementSize + j];
      return array;
    }
    var BufferViewTarget = /* @__PURE__ */ (function(BufferViewTarget2) {
      BufferViewTarget2[BufferViewTarget2["ARRAY_BUFFER"] = 34962] = "ARRAY_BUFFER";
      BufferViewTarget2[BufferViewTarget2["ELEMENT_ARRAY_BUFFER"] = 34963] = "ELEMENT_ARRAY_BUFFER";
      return BufferViewTarget2;
    })(BufferViewTarget || {});
    var WriterContext = class {
      _doc;
      jsonDoc;
      options;
      /** Explicit buffer view targets defined by glTF specification. */
      static BufferViewTarget = BufferViewTarget;
      /**
      * Implicit buffer view usage, not required by glTF specification, but nonetheless useful for
      * proper grouping of accessors into buffer views. Additional usages are defined by extensions,
      * like `EXT_mesh_gpu_instancing`.
      */
      static BufferViewUsage = BufferViewUsage$1;
      /** Maps usage type to buffer view target. Usages not mapped have undefined targets. */
      static USAGE_TO_TARGET = {
        ["ARRAY_BUFFER"]: 34962,
        ["ELEMENT_ARRAY_BUFFER"]: 34963
      };
      accessorIndexMap = /* @__PURE__ */ new Map();
      animationIndexMap = /* @__PURE__ */ new Map();
      bufferIndexMap = /* @__PURE__ */ new Map();
      cameraIndexMap = /* @__PURE__ */ new Map();
      skinIndexMap = /* @__PURE__ */ new Map();
      materialIndexMap = /* @__PURE__ */ new Map();
      meshIndexMap = /* @__PURE__ */ new Map();
      nodeIndexMap = /* @__PURE__ */ new Map();
      imageIndexMap = /* @__PURE__ */ new Map();
      textureDefIndexMap = /* @__PURE__ */ new Map();
      textureInfoDefMap = /* @__PURE__ */ new Map();
      samplerDefIndexMap = /* @__PURE__ */ new Map();
      sceneIndexMap = /* @__PURE__ */ new Map();
      imageBufferViews = [];
      otherBufferViews = /* @__PURE__ */ new Map();
      otherBufferViewsIndexMap = /* @__PURE__ */ new Map();
      extensionData = {};
      bufferURIGenerator;
      imageURIGenerator;
      logger;
      _accessorUsageMap = /* @__PURE__ */ new Map();
      accessorUsageGroupedByParent = /* @__PURE__ */ new Set(["ARRAY_BUFFER"]);
      accessorParents = /* @__PURE__ */ new Map();
      constructor(_doc, jsonDoc, options) {
        this._doc = _doc;
        this.jsonDoc = jsonDoc;
        this.options = options;
        const root = _doc.getRoot();
        const numBuffers = root.listBuffers().length;
        const numImages = root.listTextures().length;
        this.bufferURIGenerator = new UniqueURIGenerator(numBuffers > 1, () => options.basename || "buffer");
        this.imageURIGenerator = new UniqueURIGenerator(numImages > 1, (texture) => getSlot(_doc, texture) || options.basename || "texture");
        this.logger = _doc.getLogger();
      }
      /**
      * Creates a TextureInfo definition, and any Texture or Sampler definitions it requires. If
      * possible, Texture and Sampler definitions are shared.
      */
      createTextureInfoDef(texture, textureInfo) {
        const samplerDef = {
          magFilter: textureInfo.getMagFilter() || void 0,
          minFilter: textureInfo.getMinFilter() || void 0,
          wrapS: textureInfo.getWrapS(),
          wrapT: textureInfo.getWrapT()
        };
        const samplerKey = JSON.stringify(samplerDef);
        if (!this.samplerDefIndexMap.has(samplerKey)) {
          this.samplerDefIndexMap.set(samplerKey, this.jsonDoc.json.samplers.length);
          this.jsonDoc.json.samplers.push(samplerDef);
        }
        const textureDef = {
          source: this.imageIndexMap.get(texture),
          sampler: this.samplerDefIndexMap.get(samplerKey)
        };
        const textureKey = JSON.stringify(textureDef);
        if (!this.textureDefIndexMap.has(textureKey)) {
          this.textureDefIndexMap.set(textureKey, this.jsonDoc.json.textures.length);
          this.jsonDoc.json.textures.push(textureDef);
        }
        const textureInfoDef = { index: this.textureDefIndexMap.get(textureKey) };
        if (textureInfo.getTexCoord() !== 0) textureInfoDef.texCoord = textureInfo.getTexCoord();
        if (Object.keys(textureInfo.getExtras()).length > 0) textureInfoDef.extras = textureInfo.getExtras();
        this.textureInfoDefMap.set(textureInfo, textureInfoDef);
        return textureInfoDef;
      }
      createPropertyDef(property) {
        const def = {};
        if (property.getName()) def.name = property.getName();
        if (Object.keys(property.getExtras()).length > 0) def.extras = property.getExtras();
        return def;
      }
      createAccessorDef(accessor) {
        const accessorDef = this.createPropertyDef(accessor);
        accessorDef.type = accessor.getType();
        accessorDef.componentType = accessor.getComponentType();
        accessorDef.count = accessor.getCount();
        if (this._doc.getGraph().listParentEdges(accessor).some((edge) => edge.getName() === "attributes" && edge.getAttributes().key === "POSITION" || edge.getName() === "input")) {
          accessorDef.max = accessor.getMax([]).map(Math.fround);
          accessorDef.min = accessor.getMin([]).map(Math.fround);
        }
        if (accessor.getNormalized()) accessorDef.normalized = accessor.getNormalized();
        return accessorDef;
      }
      createImageData(imageDef, data, texture) {
        if (this.options.format === "GLB") {
          this.imageBufferViews.push(data);
          imageDef.bufferView = this.jsonDoc.json.bufferViews.length;
          this.jsonDoc.json.bufferViews.push({
            buffer: 0,
            byteOffset: -1,
            byteLength: data.byteLength
          });
        } else {
          const extension = ImageUtils.mimeTypeToExtension(texture.getMimeType());
          imageDef.uri = this.imageURIGenerator.createURI(texture, extension);
          this.assignResourceURI(imageDef.uri, data, false);
        }
      }
      assignResourceURI(uri, data, throwOnConflict) {
        const resources = this.jsonDoc.resources;
        if (!(uri in resources)) {
          resources[uri] = data;
          return;
        }
        if (data === resources[uri]) {
          this.logger.warn(`Duplicate resource URI, "${uri}".`);
          return;
        }
        const conflictMessage = `Resource URI "${uri}" already assigned to different data.`;
        if (!throwOnConflict) {
          this.logger.warn(conflictMessage);
          return;
        }
        throw new Error(conflictMessage);
      }
      /**
      * Returns implicit usage type of the given accessor, related to grouping accessors into
      * buffer views. Usage is a superset of buffer view target, including ARRAY_BUFFER and
      * ELEMENT_ARRAY_BUFFER, but also usages that do not match GPU buffer view targets such as
      * IBMs. Additional usages are defined by extensions, like `EXT_mesh_gpu_instancing`.
      */
      getAccessorUsage(accessor) {
        const cachedUsage = this._accessorUsageMap.get(accessor);
        if (cachedUsage) return cachedUsage;
        if (accessor.getSparse()) return "SPARSE";
        for (const edge of this._doc.getGraph().listParentEdges(accessor)) {
          const { usage } = edge.getAttributes();
          if (usage) return usage;
          if (edge.getParent().propertyType !== "Root") this.logger.warn(`Missing attribute ".usage" on edge, "${edge.getName()}".`);
        }
        return "OTHER";
      }
      /**
      * Sets usage for the given accessor. Some accessor types must be grouped into
      * buffer views with like accessors. This includes the specified buffer view "targets", but
      * also implicit usage like IBMs or instanced mesh attributes. If unspecified, an accessor
      * will be grouped with other accessors of unspecified usage.
      */
      addAccessorToUsageGroup(accessor, usage) {
        const prevUsage = this._accessorUsageMap.get(accessor);
        if (prevUsage && prevUsage !== usage) throw new Error(`Accessor with usage "${prevUsage}" cannot be reused as "${usage}".`);
        this._accessorUsageMap.set(accessor, usage);
        return this;
      }
    };
    var UniqueURIGenerator = class {
      multiple;
      basename;
      counter = {};
      constructor(multiple, basename) {
        this.multiple = multiple;
        this.basename = basename;
      }
      createURI(object, extension) {
        if (object.getURI()) return object.getURI();
        else if (!this.multiple) return `${this.basename(object)}.${extension}`;
        else {
          const basename = this.basename(object);
          this.counter[basename] = this.counter[basename] || 1;
          return `${basename}_${this.counter[basename]++}.${extension}`;
        }
      }
    };
    function getSlot(document2, texture) {
      const edge = document2.getGraph().listParentEdges(texture).find((edge2) => edge2.getParent() !== document2.getRoot());
      return edge ? edge.getName().replace(/texture$/i, "") : "";
    }
    var { BufferViewUsage } = WriterContext;
    var { UNSIGNED_INT, UNSIGNED_SHORT, UNSIGNED_BYTE } = Accessor.ComponentType;
    var SUPPORTED_PREWRITE_TYPES = /* @__PURE__ */ new Set([
      "Accessor",
      "Buffer",
      "Material",
      "Mesh"
    ]);
    var GLTFWriter = class {
      static write(doc, options) {
        const graph = doc.getGraph();
        const root = doc.getRoot();
        const json = {
          asset: {
            generator: `glTF-Transform ${VERSION}`,
            ...root.getAsset()
          },
          extras: { ...root.getExtras() }
        };
        const jsonDoc = {
          json,
          resources: {}
        };
        const context = new WriterContext(doc, jsonDoc, options);
        const logger = options.logger || Logger.DEFAULT_INSTANCE;
        const extensionsRegistered = new Set(options.extensions.map((ext) => ext.EXTENSION_NAME));
        const extensionsUsed = doc.getRoot().listExtensionsUsed().filter((ext) => extensionsRegistered.has(ext.extensionName)).sort((a, b) => a.extensionName > b.extensionName ? 1 : -1);
        const extensionsRequired = doc.getRoot().listExtensionsRequired().filter((ext) => extensionsRegistered.has(ext.extensionName)).sort((a, b) => a.extensionName > b.extensionName ? 1 : -1);
        if (extensionsUsed.length < doc.getRoot().listExtensionsUsed().length) logger.warn("Some extensions were not registered for I/O, and will not be written.");
        for (const extension of extensionsUsed) {
          const unsupportedHooks = extension.prewriteTypes.filter((type) => !SUPPORTED_PREWRITE_TYPES.has(type));
          if (unsupportedHooks.length) logger.warn(`Prewrite hooks for some types (${unsupportedHooks.join()}), requested by extension ${extension.extensionName}, are unsupported. Please file an issue or a PR.`);
          for (const key of extension.writeDependencies) extension.install(key, options.dependencies[key]);
        }
        function concatAccessors(accessors, bufferIndex, bufferByteOffset, bufferViewTarget) {
          const buffers = [];
          let byteLength = 0;
          for (const accessor of accessors) {
            const accessorDef = context.createAccessorDef(accessor);
            accessorDef.bufferView = json.bufferViews.length;
            const accessorArray = accessor.getArray();
            const data = BufferUtils.pad(BufferUtils.toView(accessorArray));
            accessorDef.byteOffset = byteLength;
            byteLength += data.byteLength;
            buffers.push(data);
            context.accessorIndexMap.set(accessor, json.accessors.length);
            json.accessors.push(accessorDef);
          }
          const bufferViewDef = {
            buffer: bufferIndex,
            byteOffset: bufferByteOffset,
            byteLength: BufferUtils.concat(buffers).byteLength
          };
          if (bufferViewTarget) bufferViewDef.target = bufferViewTarget;
          json.bufferViews.push(bufferViewDef);
          return {
            buffers,
            byteLength
          };
        }
        function interleaveAccessors(accessors, bufferIndex, bufferByteOffset) {
          const vertexCount = accessors[0].getCount();
          let byteStride = 0;
          for (const accessor of accessors) {
            const accessorDef = context.createAccessorDef(accessor);
            accessorDef.bufferView = json.bufferViews.length;
            accessorDef.byteOffset = byteStride;
            const elementSize = accessor.getElementSize();
            const componentSize = accessor.getComponentSize();
            byteStride += BufferUtils.padNumber(elementSize * componentSize);
            context.accessorIndexMap.set(accessor, json.accessors.length);
            json.accessors.push(accessorDef);
          }
          const byteLength = vertexCount * byteStride;
          const buffer = new ArrayBuffer(byteLength);
          const view = new DataView(buffer);
          for (let i = 0; i < vertexCount; i++) {
            let vertexByteOffset = 0;
            for (const accessor of accessors) {
              const elementSize = accessor.getElementSize();
              const componentSize = accessor.getComponentSize();
              const componentType = accessor.getComponentType();
              const array = accessor.getArray();
              for (let j = 0; j < elementSize; j++) {
                const viewByteOffset = i * byteStride + vertexByteOffset + j * componentSize;
                const value = array[i * elementSize + j];
                switch (componentType) {
                  case Accessor.ComponentType.FLOAT:
                    view.setFloat32(viewByteOffset, value, true);
                    break;
                  case Accessor.ComponentType.BYTE:
                    view.setInt8(viewByteOffset, value);
                    break;
                  case Accessor.ComponentType.SHORT:
                    view.setInt16(viewByteOffset, value, true);
                    break;
                  case Accessor.ComponentType.UNSIGNED_BYTE:
                    view.setUint8(viewByteOffset, value);
                    break;
                  case Accessor.ComponentType.UNSIGNED_SHORT:
                    view.setUint16(viewByteOffset, value, true);
                    break;
                  case Accessor.ComponentType.UNSIGNED_INT:
                    view.setUint32(viewByteOffset, value, true);
                    break;
                  case Accessor.ComponentType.FLOAT16:
                    view.setFloat16(viewByteOffset, value, true);
                    break;
                  case Accessor.ComponentType.FLOAT64:
                    view.setFloat64(viewByteOffset, value, true);
                    break;
                  default:
                    throw new Error("Unexpected component type: " + componentType);
                }
              }
              vertexByteOffset += BufferUtils.padNumber(elementSize * componentSize);
            }
          }
          const bufferViewDef = {
            buffer: bufferIndex,
            byteOffset: bufferByteOffset,
            byteLength,
            byteStride,
            target: WriterContext.BufferViewTarget.ARRAY_BUFFER
          };
          json.bufferViews.push(bufferViewDef);
          return {
            byteLength,
            buffers: [new Uint8Array(buffer)]
          };
        }
        function concatSparseAccessors(accessors, bufferIndex, bufferByteOffset) {
          const buffers = [];
          let byteLength = 0;
          const sparseData = /* @__PURE__ */ new Map();
          let maxIndex = -Infinity;
          let needSparseWarning = false;
          for (const accessor of accessors) {
            const accessorDef = context.createAccessorDef(accessor);
            json.accessors.push(accessorDef);
            context.accessorIndexMap.set(accessor, json.accessors.length - 1);
            const indices = [];
            const values = [];
            const el = [];
            const base = new Array(accessor.getElementSize()).fill(0);
            for (let i = 0, il = accessor.getCount(); i < il; i++) {
              accessor.getElement(i, el);
              if (MathUtils2.eq(el, base, 0)) continue;
              maxIndex = Math.max(i, maxIndex);
              indices.push(i);
              for (let j = 0; j < el.length; j++) values.push(el[j]);
            }
            const count = indices.length;
            const data = {
              accessorDef,
              count
            };
            sparseData.set(accessor, data);
            if (count === 0) continue;
            if (count > accessor.getCount() / 2) needSparseWarning = true;
            const ValueArray = ComponentTypeToTypedArray[accessor.getComponentType()];
            data.indices = indices;
            data.values = new ValueArray(values);
          }
          if (!Number.isFinite(maxIndex)) return {
            buffers,
            byteLength
          };
          if (needSparseWarning) logger.warn(`Some sparse accessors have >50% non-zero elements, which may increase file size.`);
          const IndexArray = maxIndex < 255 ? Uint8Array : maxIndex < 65535 ? Uint16Array : Uint32Array;
          const IndexComponentType = maxIndex < 255 ? UNSIGNED_BYTE : maxIndex < 65535 ? UNSIGNED_SHORT : UNSIGNED_INT;
          const indicesBufferViewDef = {
            buffer: bufferIndex,
            byteOffset: bufferByteOffset + byteLength,
            byteLength: 0
          };
          for (const accessor of accessors) {
            const data = sparseData.get(accessor);
            if (data.count === 0) continue;
            data.indicesByteOffset = indicesBufferViewDef.byteLength;
            const buffer = BufferUtils.pad(BufferUtils.toView(new IndexArray(data.indices)));
            buffers.push(buffer);
            byteLength += buffer.byteLength;
            indicesBufferViewDef.byteLength += buffer.byteLength;
          }
          json.bufferViews.push(indicesBufferViewDef);
          const indicesBufferViewIndex = json.bufferViews.length - 1;
          const valuesBufferViewDef = {
            buffer: bufferIndex,
            byteOffset: bufferByteOffset + byteLength,
            byteLength: 0
          };
          for (const accessor of accessors) {
            const data = sparseData.get(accessor);
            if (data.count === 0) continue;
            data.valuesByteOffset = valuesBufferViewDef.byteLength;
            const buffer = BufferUtils.pad(BufferUtils.toView(data.values));
            buffers.push(buffer);
            byteLength += buffer.byteLength;
            valuesBufferViewDef.byteLength += buffer.byteLength;
          }
          json.bufferViews.push(valuesBufferViewDef);
          const valuesBufferViewIndex = json.bufferViews.length - 1;
          for (const accessor of accessors) {
            const data = sparseData.get(accessor);
            if (data.count === 0) continue;
            data.accessorDef.sparse = {
              count: data.count,
              indices: {
                bufferView: indicesBufferViewIndex,
                byteOffset: data.indicesByteOffset,
                componentType: IndexComponentType
              },
              values: {
                bufferView: valuesBufferViewIndex,
                byteOffset: data.valuesByteOffset
              }
            };
          }
          return {
            buffers,
            byteLength
          };
        }
        json.accessors = [];
        json.bufferViews = [];
        json.samplers = [];
        json.textures = [];
        json.images = root.listTextures().map((texture, textureIndex) => {
          const imageDef = context.createPropertyDef(texture);
          if (texture.getMimeType()) imageDef.mimeType = texture.getMimeType();
          const image = texture.getImage();
          if (image) context.createImageData(imageDef, image, texture);
          context.imageIndexMap.set(texture, textureIndex);
          return imageDef;
        });
        extensionsUsed.filter((extension) => extension.prewriteTypes.includes("Accessor")).forEach((extension) => extension.prewrite(context, "Accessor"));
        root.listAccessors().forEach((accessor) => {
          const groupByParent = context.accessorUsageGroupedByParent;
          const accessorParents = context.accessorParents;
          if (context.accessorIndexMap.has(accessor)) return;
          const usage = context.getAccessorUsage(accessor);
          context.addAccessorToUsageGroup(accessor, usage);
          if (groupByParent.has(usage)) {
            const parent = graph.listParents(accessor).find((parent2) => parent2.propertyType !== "Root");
            accessorParents.set(accessor, parent);
          }
        });
        extensionsUsed.filter((extension) => extension.prewriteTypes.includes("Buffer")).forEach((extension) => extension.prewrite(context, "Buffer"));
        if ((root.listAccessors().length > 0 || context.otherBufferViews.size > 0 || root.listTextures().length > 0 && options.format === "GLB") && root.listBuffers().length === 0) throw new Error("Buffer required for Document resources, but none was found.");
        json.buffers = [];
        root.listBuffers().forEach((buffer, index) => {
          const bufferDef = context.createPropertyDef(buffer);
          const groupByParent = context.accessorUsageGroupedByParent;
          const accessors = buffer.listParents().filter((property) => property instanceof Accessor);
          const uniqueParents = new Set(accessors.map((accessor) => context.accessorParents.get(accessor)));
          const parentToIndex = new Map(Array.from(uniqueParents).map((parent, index2) => [parent, index2]));
          const accessorGroups = {};
          for (const accessor of accessors) {
            if (context.accessorIndexMap.has(accessor)) continue;
            const usage = context.getAccessorUsage(accessor);
            let key = usage;
            if (groupByParent.has(usage)) {
              const parent = context.accessorParents.get(accessor);
              key += `:${parentToIndex.get(parent)}`;
            }
            accessorGroups[key] ||= {
              usage,
              accessors: []
            };
            accessorGroups[key].accessors.push(accessor);
          }
          const buffers = [];
          const bufferIndex = json.buffers.length;
          let bufferByteLength = 0;
          for (const { usage, accessors: groupAccessors } of Object.values(accessorGroups)) if (usage === BufferViewUsage.ARRAY_BUFFER && options.vertexLayout === "interleaved") {
            const result = interleaveAccessors(groupAccessors, bufferIndex, bufferByteLength);
            bufferByteLength += result.byteLength;
            for (const buffer2 of result.buffers) buffers.push(buffer2);
          } else if (usage === BufferViewUsage.ARRAY_BUFFER) for (const accessor of groupAccessors) {
            const result = interleaveAccessors([accessor], bufferIndex, bufferByteLength);
            bufferByteLength += result.byteLength;
            for (const buffer2 of result.buffers) buffers.push(buffer2);
          }
          else if (usage === BufferViewUsage.SPARSE) {
            const result = concatSparseAccessors(groupAccessors, bufferIndex, bufferByteLength);
            bufferByteLength += result.byteLength;
            for (const buffer2 of result.buffers) buffers.push(buffer2);
          } else if (usage === BufferViewUsage.ELEMENT_ARRAY_BUFFER) {
            const target = WriterContext.BufferViewTarget.ELEMENT_ARRAY_BUFFER;
            const result = concatAccessors(groupAccessors, bufferIndex, bufferByteLength, target);
            bufferByteLength += result.byteLength;
            for (const buffer2 of result.buffers) buffers.push(buffer2);
          } else {
            const result = concatAccessors(groupAccessors, bufferIndex, bufferByteLength);
            bufferByteLength += result.byteLength;
            for (const buffer2 of result.buffers) buffers.push(buffer2);
          }
          if (context.imageBufferViews.length && index === 0) for (let i = 0; i < context.imageBufferViews.length; i++) {
            json.bufferViews[json.images[i].bufferView].byteOffset = bufferByteLength;
            bufferByteLength += context.imageBufferViews[i].byteLength;
            buffers.push(context.imageBufferViews[i]);
            if (bufferByteLength % 8) {
              const imagePadding = 8 - bufferByteLength % 8;
              bufferByteLength += imagePadding;
              buffers.push(new Uint8Array(imagePadding));
            }
          }
          if (context.otherBufferViews.has(buffer)) for (const data of context.otherBufferViews.get(buffer)) {
            json.bufferViews.push({
              buffer: bufferIndex,
              byteOffset: bufferByteLength,
              byteLength: data.byteLength
            });
            context.otherBufferViewsIndexMap.set(data, json.bufferViews.length - 1);
            bufferByteLength += data.byteLength;
            buffers.push(data);
          }
          if (bufferByteLength) {
            let uri;
            if (options.format === "GLB") uri = GLB_BUFFER;
            else {
              uri = context.bufferURIGenerator.createURI(buffer, "bin");
              bufferDef.uri = uri;
            }
            bufferDef.byteLength = bufferByteLength;
            context.assignResourceURI(uri, BufferUtils.concat(buffers), true);
          }
          json.buffers.push(bufferDef);
          context.bufferIndexMap.set(buffer, index);
        });
        if (root.listAccessors().find((a) => !a.getBuffer())) logger.warn("Skipped writing one or more Accessors: no Buffer assigned.");
        extensionsUsed.filter((extension) => extension.prewriteTypes.includes("Material")).forEach((extension) => extension.prewrite(context, "Material"));
        json.materials = root.listMaterials().map((material, index) => {
          const materialDef = context.createPropertyDef(material);
          if (material.getAlphaMode() !== Material.AlphaMode.OPAQUE) materialDef.alphaMode = material.getAlphaMode();
          if (material.getAlphaMode() === Material.AlphaMode.MASK) materialDef.alphaCutoff = material.getAlphaCutoff();
          if (material.getDoubleSided()) materialDef.doubleSided = true;
          materialDef.pbrMetallicRoughness = {};
          if (!MathUtils2.eq(material.getBaseColorFactor(), [
            1,
            1,
            1,
            1
          ])) materialDef.pbrMetallicRoughness.baseColorFactor = material.getBaseColorFactor();
          if (!MathUtils2.eq(material.getEmissiveFactor(), [
            0,
            0,
            0
          ])) materialDef.emissiveFactor = material.getEmissiveFactor();
          if (material.getRoughnessFactor() !== 1) materialDef.pbrMetallicRoughness.roughnessFactor = material.getRoughnessFactor();
          if (material.getMetallicFactor() !== 1) materialDef.pbrMetallicRoughness.metallicFactor = material.getMetallicFactor();
          if (material.getBaseColorTexture()) {
            const texture = material.getBaseColorTexture();
            const textureInfo = material.getBaseColorTextureInfo();
            materialDef.pbrMetallicRoughness.baseColorTexture = context.createTextureInfoDef(texture, textureInfo);
          }
          if (material.getEmissiveTexture()) {
            const texture = material.getEmissiveTexture();
            const textureInfo = material.getEmissiveTextureInfo();
            materialDef.emissiveTexture = context.createTextureInfoDef(texture, textureInfo);
          }
          if (material.getNormalTexture()) {
            const texture = material.getNormalTexture();
            const textureInfo = material.getNormalTextureInfo();
            const textureInfoDef = context.createTextureInfoDef(texture, textureInfo);
            if (material.getNormalScale() !== 1) textureInfoDef.scale = material.getNormalScale();
            materialDef.normalTexture = textureInfoDef;
          }
          if (material.getOcclusionTexture()) {
            const texture = material.getOcclusionTexture();
            const textureInfo = material.getOcclusionTextureInfo();
            const textureInfoDef = context.createTextureInfoDef(texture, textureInfo);
            if (material.getOcclusionStrength() !== 1) textureInfoDef.strength = material.getOcclusionStrength();
            materialDef.occlusionTexture = textureInfoDef;
          }
          if (material.getMetallicRoughnessTexture()) {
            const texture = material.getMetallicRoughnessTexture();
            const textureInfo = material.getMetallicRoughnessTextureInfo();
            materialDef.pbrMetallicRoughness.metallicRoughnessTexture = context.createTextureInfoDef(texture, textureInfo);
          }
          context.materialIndexMap.set(material, index);
          return materialDef;
        });
        extensionsUsed.filter((extension) => extension.prewriteTypes.includes("Mesh")).forEach((extension) => extension.prewrite(context, "Mesh"));
        json.meshes = root.listMeshes().map((mesh, index) => {
          const meshDef = context.createPropertyDef(mesh);
          let targetNames = null;
          meshDef.primitives = mesh.listPrimitives().map((primitive) => {
            const primitiveDef = { attributes: {} };
            primitiveDef.mode = primitive.getMode();
            const material = primitive.getMaterial();
            if (material) primitiveDef.material = context.materialIndexMap.get(material);
            if (Object.keys(primitive.getExtras()).length) primitiveDef.extras = primitive.getExtras();
            const indices = primitive.getIndices();
            if (indices) primitiveDef.indices = context.accessorIndexMap.get(indices);
            for (const semantic of primitive.listSemantics()) primitiveDef.attributes[semantic] = context.accessorIndexMap.get(primitive.getAttribute(semantic));
            for (const target of primitive.listTargets()) {
              const targetDef = {};
              for (const semantic of target.listSemantics()) targetDef[semantic] = context.accessorIndexMap.get(target.getAttribute(semantic));
              primitiveDef.targets = primitiveDef.targets || [];
              primitiveDef.targets.push(targetDef);
            }
            if (primitive.listTargets().length && !targetNames) targetNames = primitive.listTargets().map((target) => target.getName());
            return primitiveDef;
          });
          if (mesh.getWeights().length) meshDef.weights = mesh.getWeights();
          if (targetNames) {
            meshDef.extras = meshDef.extras || {};
            meshDef.extras["targetNames"] = targetNames;
          }
          context.meshIndexMap.set(mesh, index);
          return meshDef;
        });
        json.cameras = root.listCameras().map((camera, index) => {
          const cameraDef = context.createPropertyDef(camera);
          cameraDef.type = camera.getType();
          if (cameraDef.type === Camera.Type.PERSPECTIVE) {
            cameraDef.perspective = {
              znear: camera.getZNear(),
              zfar: camera.getZFar(),
              yfov: camera.getYFov()
            };
            const aspectRatio = camera.getAspectRatio();
            if (aspectRatio !== null) cameraDef.perspective.aspectRatio = aspectRatio;
          } else cameraDef.orthographic = {
            znear: camera.getZNear(),
            zfar: camera.getZFar(),
            xmag: camera.getXMag(),
            ymag: camera.getYMag()
          };
          context.cameraIndexMap.set(camera, index);
          return cameraDef;
        });
        json.nodes = root.listNodes().map((node, index) => {
          const nodeDef = context.createPropertyDef(node);
          if (!MathUtils2.eq(node.getTranslation(), [
            0,
            0,
            0
          ])) nodeDef.translation = node.getTranslation();
          if (!MathUtils2.eq(node.getRotation(), [
            0,
            0,
            0,
            1
          ])) nodeDef.rotation = node.getRotation();
          if (!MathUtils2.eq(node.getScale(), [
            1,
            1,
            1
          ])) nodeDef.scale = node.getScale();
          if (node.getWeights().length) nodeDef.weights = node.getWeights();
          context.nodeIndexMap.set(node, index);
          return nodeDef;
        });
        json.skins = root.listSkins().map((skin, index) => {
          const skinDef = context.createPropertyDef(skin);
          const inverseBindMatrices = skin.getInverseBindMatrices();
          if (inverseBindMatrices) skinDef.inverseBindMatrices = context.accessorIndexMap.get(inverseBindMatrices);
          const skeleton = skin.getSkeleton();
          if (skeleton) skinDef.skeleton = context.nodeIndexMap.get(skeleton);
          skinDef.joints = skin.listJoints().map((joint) => context.nodeIndexMap.get(joint));
          context.skinIndexMap.set(skin, index);
          return skinDef;
        });
        root.listNodes().forEach((node, index) => {
          const nodeDef = json.nodes[index];
          const mesh = node.getMesh();
          if (mesh) nodeDef.mesh = context.meshIndexMap.get(mesh);
          const camera = node.getCamera();
          if (camera) nodeDef.camera = context.cameraIndexMap.get(camera);
          const skin = node.getSkin();
          if (skin) nodeDef.skin = context.skinIndexMap.get(skin);
          if (node.listChildren().length > 0) nodeDef.children = node.listChildren().map((node2) => context.nodeIndexMap.get(node2));
        });
        json.animations = root.listAnimations().map((animation, index) => {
          const animationDef = context.createPropertyDef(animation);
          const samplerIndexMap = /* @__PURE__ */ new Map();
          animationDef.samplers = animation.listSamplers().map((sampler, samplerIndex) => {
            const samplerDef = context.createPropertyDef(sampler);
            samplerDef.input = context.accessorIndexMap.get(sampler.getInput());
            samplerDef.output = context.accessorIndexMap.get(sampler.getOutput());
            samplerDef.interpolation = sampler.getInterpolation();
            samplerIndexMap.set(sampler, samplerIndex);
            return samplerDef;
          });
          animationDef.channels = animation.listChannels().map((channel) => {
            const channelDef = context.createPropertyDef(channel);
            channelDef.sampler = samplerIndexMap.get(channel.getSampler());
            channelDef.target = {
              node: context.nodeIndexMap.get(channel.getTargetNode()),
              path: channel.getTargetPath()
            };
            return channelDef;
          });
          context.animationIndexMap.set(animation, index);
          return animationDef;
        });
        json.scenes = root.listScenes().map((scene, index) => {
          const sceneDef = context.createPropertyDef(scene);
          sceneDef.nodes = scene.listChildren().map((node) => context.nodeIndexMap.get(node));
          context.sceneIndexMap.set(scene, index);
          return sceneDef;
        });
        const defaultScene = root.getDefaultScene();
        if (defaultScene) json.scene = root.listScenes().indexOf(defaultScene);
        json.extensionsUsed = extensionsUsed.map((ext) => ext.extensionName);
        json.extensionsRequired = extensionsRequired.map((ext) => ext.extensionName);
        extensionsUsed.forEach((extension) => extension.write(context));
        clean(json);
        return jsonDoc;
      }
    };
    function clean(object) {
      const unused = [];
      for (const key in object) {
        const value = object[key];
        if (Array.isArray(value) && value.length === 0) unused.push(key);
        else if (value === null || value === "") unused.push(key);
        else if (value && typeof value === "object" && Object.keys(value).length === 0) unused.push(key);
      }
      for (const key of unused) delete object[key];
    }
    var PlatformIO = class {
      _logger = Logger.DEFAULT_INSTANCE;
      _extensions = /* @__PURE__ */ new Set();
      _dependencies = {};
      _vertexLayout = "interleaved";
      _strictResources = true;
      /** @hidden */
      lastReadBytes = 0;
      /** @hidden */
      lastWriteBytes = 0;
      /** Sets the {@link Logger} used by this I/O instance. Defaults to Logger.DEFAULT_INSTANCE. */
      setLogger(logger) {
        this._logger = logger;
        return this;
      }
      /** Registers extensions, enabling I/O class to read and write glTF assets requiring them. */
      registerExtensions(extensions) {
        for (const extension of extensions) {
          this._extensions.add(extension);
          extension.register();
        }
        return this;
      }
      /** Registers dependencies used (e.g. by extensions) in the I/O process. */
      registerDependencies(dependencies) {
        Object.assign(this._dependencies, dependencies);
        return this;
      }
      /**
      * Sets the vertex layout method used by this I/O instance. Defaults to
      * VertexLayout.INTERLEAVED.
      */
      setVertexLayout(layout) {
        this._vertexLayout = layout;
        return this;
      }
      /**
      * Sets whether missing external resources should throw errors (strict mode) or
      * be ignored with warnings. Missing images can be ignored, but missing buffers
      * will currently always result in an error. When strict mode is disabled and
      * missing resources are encountered, the resulting {@link Document} will be
      * created in an invalid state. Manual fixes to the Document may be necessary,
      * resolving null images in {@link Texture Textures} or removing the affected
      * Textures, before the Document can be written to output or used in transforms.
      *
      * Defaults to true (strict mode).
      */
      setStrictResources(strict) {
        this._strictResources = strict;
        return this;
      }
      /**********************************************************************************************
      * Public Read API.
      */
      /** Reads a {@link Document} from the given URI. */
      async read(uri) {
        return await this.readJSON(await this.readAsJSON(uri));
      }
      /** Loads a URI and returns a {@link JSONDocument} struct, without parsing. */
      async readAsJSON(uri) {
        const view = await this.readURI(uri, "view");
        this.lastReadBytes = view.byteLength;
        const jsonDoc = isGLB(view) ? this._binaryToJSON(view) : {
          json: JSON.parse(BufferUtils.decodeText(view)),
          resources: {}
        };
        await this._readResourcesExternal(jsonDoc, this.dirname(uri));
        this._readResourcesInternal(jsonDoc);
        return jsonDoc;
      }
      /** Converts glTF-formatted JSON and a resource map to a {@link Document}. */
      async readJSON(jsonDoc) {
        jsonDoc = this._copyJSON(jsonDoc);
        this._readResourcesInternal(jsonDoc);
        return GLTFReader.read(jsonDoc, {
          extensions: Array.from(this._extensions),
          dependencies: this._dependencies,
          logger: this._logger
        });
      }
      /** Converts a GLB-formatted Uint8Array to a {@link JSONDocument}. */
      async binaryToJSON(glb) {
        const jsonDoc = this._binaryToJSON(BufferUtils.assertView(glb));
        this._readResourcesInternal(jsonDoc);
        const json = jsonDoc.json;
        if (json.buffers && json.buffers.some((bufferDef) => isExternalBuffer(jsonDoc, bufferDef))) throw new Error("Cannot resolve external buffers with binaryToJSON().");
        else if (json.images && json.images.some((imageDef) => isExternalImage(jsonDoc, imageDef))) throw new Error("Cannot resolve external images with binaryToJSON().");
        return jsonDoc;
      }
      /** Converts a GLB-formatted Uint8Array to a {@link Document}. */
      async readBinary(glb) {
        return this.readJSON(await this.binaryToJSON(BufferUtils.assertView(glb)));
      }
      /**********************************************************************************************
      * Public Write API.
      */
      /** Converts a {@link Document} to glTF-formatted JSON and a resource map. */
      async writeJSON(doc, _options = {}) {
        if (_options.format === "GLB" && doc.getRoot().listBuffers().length > 1) throw new Error("GLB must have 0\u20131 buffers.");
        return GLTFWriter.write(doc, {
          format: _options.format || "GLTF",
          basename: _options.basename || "",
          logger: this._logger,
          vertexLayout: this._vertexLayout,
          dependencies: { ...this._dependencies },
          extensions: Array.from(this._extensions)
        });
      }
      /** Converts a {@link Document} to a GLB-formatted Uint8Array. */
      async writeBinary(doc) {
        const { json, resources } = await this.writeJSON(doc, { format: "GLB" });
        const header = new Uint32Array([
          1179937895,
          2,
          12
        ]);
        const jsonText = JSON.stringify(json);
        const jsonChunkData = BufferUtils.pad(BufferUtils.encodeText(jsonText), 32);
        const jsonChunkHeader = BufferUtils.toView(new Uint32Array([jsonChunkData.byteLength, 1313821514]));
        const jsonChunk = BufferUtils.concat([jsonChunkHeader, jsonChunkData]);
        header[header.length - 1] += jsonChunk.byteLength;
        const binBuffer = Object.values(resources)[0];
        if (!binBuffer || !binBuffer.byteLength) return BufferUtils.concat([BufferUtils.toView(header), jsonChunk]);
        const binChunkData = BufferUtils.pad(binBuffer, 0);
        const binChunkHeader = BufferUtils.toView(new Uint32Array([binChunkData.byteLength, 5130562]));
        const binChunk = BufferUtils.concat([binChunkHeader, binChunkData]);
        header[header.length - 1] += binChunk.byteLength;
        return BufferUtils.concat([
          BufferUtils.toView(header),
          jsonChunk,
          binChunk
        ]);
      }
      /**********************************************************************************************
      * Internal.
      */
      async _readResourcesExternal(jsonDoc, base) {
        const images = jsonDoc.json.images || [];
        const buffers = jsonDoc.json.buffers || [];
        const pendingResources = [...images, ...buffers].map(async (resource) => {
          const uri = resource.uri;
          if (!uri || uri.match(/data:/)) return Promise.resolve();
          try {
            jsonDoc.resources[uri] = await this.readURI(this.resolve(base, uri), "view");
            this.lastReadBytes += jsonDoc.resources[uri].byteLength;
          } catch (error) {
            if (!this._strictResources && images.includes(resource)) {
              this._logger.warn(`Failed to load image URI, "${uri}". ${error}`);
              jsonDoc.resources[uri] = null;
            } else throw error;
          }
        });
        await Promise.all(pendingResources);
      }
      _readResourcesInternal(jsonDoc) {
        function resolveResource(resource) {
          if (!resource.uri) return;
          if (resource.uri in jsonDoc.resources) {
            BufferUtils.assertView(jsonDoc.resources[resource.uri]);
            return;
          }
          if (resource.uri.match(/data:/)) {
            const resourceUUID = `__${uuid()}.${FileUtils.extension(resource.uri)}`;
            jsonDoc.resources[resourceUUID] = BufferUtils.createBufferFromDataURI(resource.uri);
            resource.uri = resourceUUID;
          }
        }
        (jsonDoc.json.images || []).forEach((image) => {
          if (image.bufferView === void 0 && image.uri === void 0) throw new Error("Missing resource URI or buffer view.");
          resolveResource(image);
        });
        (jsonDoc.json.buffers || []).forEach(resolveResource);
      }
      /**
      * Creates a shallow copy of glTF-formatted {@link JSONDocument}.
      *
      * Images, Buffers, and Resources objects are deep copies so that PlatformIO can safely
      * modify them during the parsing process. Other properties are shallow copies, and buffers
      * are passed by reference.
      */
      _copyJSON(jsonDoc) {
        const { images, buffers } = jsonDoc.json;
        jsonDoc = {
          json: { ...jsonDoc.json },
          resources: { ...jsonDoc.resources }
        };
        if (images) jsonDoc.json.images = images.map((image) => ({ ...image }));
        if (buffers) jsonDoc.json.buffers = buffers.map((buffer) => ({ ...buffer }));
        return jsonDoc;
      }
      /** Internal version of binaryToJSON; does not warn about external resources. */
      _binaryToJSON(glb) {
        if (!isGLB(glb)) throw new Error("Invalid glTF 2.0 binary.");
        const jsonChunkHeader = new Uint32Array(glb.buffer, glb.byteOffset + 12, 2);
        if (jsonChunkHeader[1] !== 1313821514) throw new Error("Missing required GLB JSON chunk.");
        const jsonByteOffset = 20;
        const jsonByteLength = jsonChunkHeader[0];
        const jsonText = BufferUtils.decodeText(BufferUtils.toView(glb, jsonByteOffset, jsonByteLength));
        const json = JSON.parse(jsonText);
        const binByteOffset = jsonByteOffset + jsonByteLength;
        if (glb.byteLength <= binByteOffset) return {
          json,
          resources: {}
        };
        const binChunkHeader = new Uint32Array(glb.buffer, glb.byteOffset + binByteOffset, 2);
        if (binChunkHeader[1] !== 5130562) return {
          json,
          resources: {}
        };
        const binByteLength = binChunkHeader[0];
        const binBuffer = BufferUtils.toView(glb, binByteOffset + 8, binByteLength);
        return {
          json,
          resources: { [GLB_BUFFER]: binBuffer }
        };
      }
    };
    function isExternalBuffer(jsonDocument, bufferDef) {
      return bufferDef.uri !== void 0 && !(bufferDef.uri in jsonDocument.resources);
    }
    function isExternalImage(jsonDocument, imageDef) {
      return imageDef.uri !== void 0 && !(imageDef.uri in jsonDocument.resources) && imageDef.bufferView === void 0;
    }
    function isGLB(view) {
      if (view.byteLength < 3 * Uint32Array.BYTES_PER_ELEMENT) return false;
      const header = new Uint32Array(view.buffer, view.byteOffset, 3);
      return header[0] === 1179937895 && header[1] === 2;
    }
    var NodeIO2 = class extends PlatformIO {
      _fetch;
      _fetchConfig;
      _init;
      _fetchEnabled = false;
      /**
      * Constructs a new NodeIO service. Instances are reusable. By default, only NodeIO can only
      * read/write paths on disk. To enable HTTP requests, provide a Fetch API implementation and
      * enable {@link NodeIO.setAllowNetwork setAllowNetwork}.
      *
      * @param fetch Implementation of Fetch API.
      * @param fetchConfig Configuration object for Fetch API.
      */
      constructor(_fetch = null, _fetchConfig = HTTPUtils.DEFAULT_INIT) {
        super();
        this._fetch = _fetch;
        this._fetchConfig = _fetchConfig;
        this._init = this.init();
      }
      async init() {
        if (this._init) return this._init;
        return Promise.all([import("node:fs"), import("node:path")]).then(([fs, path]) => {
          this._fs = fs.promises;
          this._path = path;
        });
      }
      setAllowNetwork(allow) {
        if (allow && !this._fetch) throw new Error("NodeIO requires a Fetch API implementation for HTTP requests.");
        this._fetchEnabled = allow;
        return this;
      }
      async readURI(uri, type) {
        await this.init();
        if (HTTPUtils.isAbsoluteURL(uri)) {
          if (!this._fetchEnabled || !this._fetch) throw new Error("Network request blocked. Allow HTTP requests explicitly, if needed.");
          const response = await this._fetch(uri, this._fetchConfig);
          switch (type) {
            case "view":
              return new Uint8Array(await response.arrayBuffer());
            case "text":
              return response.text();
          }
        } else switch (type) {
          case "view":
            return this._fs.readFile(uri);
          case "text":
            return this._fs.readFile(uri, "utf8");
        }
      }
      resolve(base, path) {
        if (HTTPUtils.isAbsoluteURL(base) || HTTPUtils.isAbsoluteURL(path)) return HTTPUtils.resolve(base, path);
        return this._path.resolve(base, decodeURIComponent(path));
      }
      dirname(uri) {
        if (HTTPUtils.isAbsoluteURL(uri)) return HTTPUtils.dirname(uri);
        return this._path.dirname(uri);
      }
      /**********************************************************************************************
      * Public.
      */
      /** Writes a {@link Document} instance to a local path. */
      async write(uri, doc) {
        await this.init();
        await (!!uri.match(/\.glb$/) ? this._writeGLB(uri, doc) : this._writeGLTF(uri, doc));
      }
      /**********************************************************************************************
      * Private.
      */
      /** @internal */
      async _writeGLTF(uri, doc) {
        this.lastWriteBytes = 0;
        const { json, resources } = await this.writeJSON(doc, {
          format: "GLTF",
          basename: FileUtils.basename(uri)
        });
        const { _fs: fs, _path: path } = this;
        const dir = path.dirname(uri);
        const jsonContent = JSON.stringify(json, null, 2);
        await fs.writeFile(uri, jsonContent);
        this.lastWriteBytes += jsonContent.length;
        for (const batch of listBatches(Object.keys(resources), 10)) await Promise.all(batch.map(async (resourceURI) => {
          if (HTTPUtils.isAbsoluteURL(resourceURI)) {
            if (HTTPUtils.extension(resourceURI) === "bin") throw new Error(`Cannot write buffer to path "${resourceURI}".`);
            return;
          }
          const resourcePath = path.join(dir, decodeURIComponent(resourceURI));
          await fs.mkdir(path.dirname(resourcePath), { recursive: true });
          await fs.writeFile(resourcePath, resources[resourceURI]);
          this.lastWriteBytes += resources[resourceURI].byteLength;
        }));
      }
      /** @internal */
      async _writeGLB(uri, doc) {
        const buffer = await this.writeBinary(doc);
        await this._fs.writeFile(uri, buffer);
        this.lastWriteBytes = buffer.byteLength;
      }
    };
    function listBatches(array, batchSize) {
      const batches = [];
      for (let i = 0, il = array.length; i < il; i += batchSize) {
        const batch = [];
        for (let j = 0; j < batchSize && i + j < il; j++) batch.push(array[i + j]);
        batches.push(batch);
      }
      return batches;
    }
    var DenoIO = class extends NodeIO2 {
    };
    var WebIO = class extends PlatformIO {
      _fetchConfig;
      /**
      * Constructs a new WebIO service. Instances are reusable.
      * @param fetchConfig Configuration object for Fetch API.
      */
      constructor(fetchConfig = HTTPUtils.DEFAULT_INIT) {
        super();
        this._fetchConfig = fetchConfig;
      }
      async readURI(uri, type) {
        const response = await fetch(uri, this._fetchConfig);
        switch (type) {
          case "view":
            return new Uint8Array(await response.arrayBuffer());
          case "text":
            return response.text();
        }
      }
      resolve(base, path) {
        return HTTPUtils.resolve(base, path);
      }
      dirname(uri) {
        return HTTPUtils.dirname(uri);
      }
    };
    exports2.Accessor = Accessor;
    exports2.Animation = Animation;
    exports2.AnimationChannel = AnimationChannel;
    exports2.AnimationSampler = AnimationSampler;
    exports2.Buffer = Buffer$1;
    exports2.BufferUtils = BufferUtils;
    exports2.COPY_IDENTITY = COPY_IDENTITY;
    exports2.Camera = Camera;
    exports2.ColorUtils = ColorUtils;
    exports2.ComponentTypeToTypedArray = ComponentTypeToTypedArray;
    exports2.DenoIO = DenoIO;
    exports2.Document = Document;
    exports2.ExtensibleProperty = ExtensibleProperty;
    exports2.Extension = Extension;
    exports2.ExtensionProperty = ExtensionProperty;
    exports2.FileUtils = FileUtils;
    exports2.Format = Format;
    exports2.GLB_BUFFER = GLB_BUFFER;
    Object.defineProperty(exports2, "Graph", {
      enumerable: true,
      get: function() {
        return property_graph.Graph;
      }
    });
    Object.defineProperty(exports2, "GraphEdge", {
      enumerable: true,
      get: function() {
        return property_graph.GraphEdge;
      }
    });
    exports2.HTTPUtils = HTTPUtils;
    exports2.ImageUtils = ImageUtils;
    exports2.Logger = Logger;
    exports2.Material = Material;
    exports2.MathUtils = MathUtils2;
    exports2.Mesh = Mesh;
    exports2.Node = Node;
    exports2.NodeIO = NodeIO2;
    exports2.PlatformIO = PlatformIO;
    exports2.Primitive = Primitive;
    exports2.PrimitiveTarget = PrimitiveTarget;
    exports2.Property = Property;
    exports2.PropertyType = PropertyType;
    exports2.ReaderContext = ReaderContext;
    Object.defineProperty(exports2, "RefList", {
      enumerable: true,
      get: function() {
        return property_graph.RefList;
      }
    });
    Object.defineProperty(exports2, "RefMap", {
      enumerable: true,
      get: function() {
        return property_graph.RefMap;
      }
    });
    Object.defineProperty(exports2, "RefSet", {
      enumerable: true,
      get: function() {
        return property_graph.RefSet;
      }
    });
    exports2.Root = Root;
    exports2.Scene = Scene;
    exports2.Skin = Skin;
    exports2.Texture = Texture;
    exports2.TextureChannel = TextureChannel;
    exports2.TextureInfo = TextureInfo;
    exports2.VERSION = VERSION;
    exports2.Verbosity = Verbosity;
    exports2.VertexLayout = VertexLayout;
    exports2.WebIO = WebIO;
    exports2.WriterContext = WriterContext;
    exports2.getBounds = getBounds;
    exports2.uuid = uuid;
  }
});

// node_modules/ktx-parse/dist/ktx-parse.cjs
var require_ktx_parse = __commonJS({
  "node_modules/ktx-parse/dist/ktx-parse.cjs"(exports2) {
    var KHR_SUPERCOMPRESSION_NONE = 0;
    var KHR_SUPERCOMPRESSION_BASISLZ = 1;
    var KHR_SUPERCOMPRESSION_ZSTD = 2;
    var KHR_SUPERCOMPRESSION_ZLIB = 3;
    var KHR_DF_KHR_DESCRIPTORTYPE_BASICFORMAT = 0;
    var KHR_DF_VENDORID_KHRONOS = 0;
    var KHR_DF_VERSION = 2;
    var KHR_DF_MODEL_UNSPECIFIED = 0;
    var KHR_DF_MODEL_RGBSDA = 1;
    var KHR_DF_MODEL_ETC1 = 160;
    var KHR_DF_MODEL_ETC2 = 161;
    var KHR_DF_MODEL_ASTC = 162;
    var KHR_DF_MODEL_ETC1S = 163;
    var KHR_DF_MODEL_UASTC = 166;
    var KHR_DF_FLAG_ALPHA_STRAIGHT = 0;
    var KHR_DF_FLAG_ALPHA_PREMULTIPLIED = 1;
    var KHR_DF_TRANSFER_UNSPECIFIED = 0;
    var KHR_DF_TRANSFER_LINEAR = 1;
    var KHR_DF_TRANSFER_SRGB = 2;
    var KHR_DF_TRANSFER_ITU = 3;
    var KHR_DF_TRANSFER_NTSC = 4;
    var KHR_DF_TRANSFER_SLOG = 5;
    var KHR_DF_TRANSFER_SLOG2 = 6;
    var KHR_DF_TRANSFER_BT1886 = 7;
    var KHR_DF_TRANSFER_HLG_OETF = 8;
    var KHR_DF_TRANSFER_HLG_EOTF = 9;
    var KHR_DF_TRANSFER_PQ_EOTF = 10;
    var KHR_DF_TRANSFER_PQ_OETF = 11;
    var KHR_DF_TRANSFER_DCIP3 = 12;
    var KHR_DF_TRANSFER_PAL_OETF = 13;
    var KHR_DF_TRANSFER_PAL625_EOTF = 14;
    var KHR_DF_TRANSFER_ST240 = 15;
    var KHR_DF_TRANSFER_ACESCC = 16;
    var KHR_DF_TRANSFER_ACESCCT = 17;
    var KHR_DF_TRANSFER_ADOBERGB = 18;
    var KHR_DF_PRIMARIES_UNSPECIFIED = 0;
    var KHR_DF_PRIMARIES_BT709 = 1;
    var KHR_DF_PRIMARIES_BT601_EBU = 2;
    var KHR_DF_PRIMARIES_BT601_SMPTE = 3;
    var KHR_DF_PRIMARIES_BT2020 = 4;
    var KHR_DF_PRIMARIES_CIEXYZ = 5;
    var KHR_DF_PRIMARIES_ACES = 6;
    var KHR_DF_PRIMARIES_ACESCC = 7;
    var KHR_DF_PRIMARIES_NTSC1953 = 8;
    var KHR_DF_PRIMARIES_PAL525 = 9;
    var KHR_DF_PRIMARIES_DISPLAYP3 = 10;
    var KHR_DF_PRIMARIES_ADOBERGB = 11;
    var KHR_DF_CHANNEL_RGBSDA_RED = 0;
    var KHR_DF_CHANNEL_RGBSDA_GREEN = 1;
    var KHR_DF_CHANNEL_RGBSDA_BLUE = 2;
    var KHR_DF_CHANNEL_RGBSDA_STENCIL = 13;
    var KHR_DF_CHANNEL_RGBSDA_DEPTH = 14;
    var KHR_DF_CHANNEL_RGBSDA_ALPHA = 15;
    var KHR_DF_SAMPLE_DATATYPE_FLOAT = 128;
    var KHR_DF_SAMPLE_DATATYPE_SIGNED = 64;
    var KHR_DF_SAMPLE_DATATYPE_EXPONENT = 32;
    var KHR_DF_SAMPLE_DATATYPE_LINEAR = 16;
    var VK_FORMAT_UNDEFINED = 0;
    var VK_FORMAT_R4G4_UNORM_PACK8 = 1;
    var VK_FORMAT_R4G4B4A4_UNORM_PACK16 = 2;
    var VK_FORMAT_B4G4R4A4_UNORM_PACK16 = 3;
    var VK_FORMAT_R5G6B5_UNORM_PACK16 = 4;
    var VK_FORMAT_B5G6R5_UNORM_PACK16 = 5;
    var VK_FORMAT_R5G5B5A1_UNORM_PACK16 = 6;
    var VK_FORMAT_B5G5R5A1_UNORM_PACK16 = 7;
    var VK_FORMAT_A1R5G5B5_UNORM_PACK16 = 8;
    var VK_FORMAT_R8_UNORM = 9;
    var VK_FORMAT_R8_SNORM = 10;
    var VK_FORMAT_R8_UINT = 13;
    var VK_FORMAT_R8_SINT = 14;
    var VK_FORMAT_R8_SRGB = 15;
    var VK_FORMAT_R8G8_UNORM = 16;
    var VK_FORMAT_R8G8_SNORM = 17;
    var VK_FORMAT_R8G8_UINT = 20;
    var VK_FORMAT_R8G8_SINT = 21;
    var VK_FORMAT_R8G8_SRGB = 22;
    var VK_FORMAT_R8G8B8_UNORM = 23;
    var VK_FORMAT_R8G8B8_SNORM = 24;
    var VK_FORMAT_R8G8B8_UINT = 27;
    var VK_FORMAT_R8G8B8_SINT = 28;
    var VK_FORMAT_R8G8B8_SRGB = 29;
    var VK_FORMAT_B8G8R8_UNORM = 30;
    var VK_FORMAT_B8G8R8_SNORM = 31;
    var VK_FORMAT_B8G8R8_UINT = 34;
    var VK_FORMAT_B8G8R8_SINT = 35;
    var VK_FORMAT_B8G8R8_SRGB = 36;
    var VK_FORMAT_R8G8B8A8_UNORM = 37;
    var VK_FORMAT_R8G8B8A8_SNORM = 38;
    var VK_FORMAT_R8G8B8A8_UINT = 41;
    var VK_FORMAT_R8G8B8A8_SINT = 42;
    var VK_FORMAT_R8G8B8A8_SRGB = 43;
    var VK_FORMAT_B8G8R8A8_UNORM = 44;
    var VK_FORMAT_B8G8R8A8_SNORM = 45;
    var VK_FORMAT_B8G8R8A8_UINT = 48;
    var VK_FORMAT_B8G8R8A8_SINT = 49;
    var VK_FORMAT_B8G8R8A8_SRGB = 50;
    var VK_FORMAT_A2R10G10B10_UNORM_PACK32 = 58;
    var VK_FORMAT_A2R10G10B10_SNORM_PACK32 = 59;
    var VK_FORMAT_A2R10G10B10_UINT_PACK32 = 62;
    var VK_FORMAT_A2R10G10B10_SINT_PACK32 = 63;
    var VK_FORMAT_A2B10G10R10_UNORM_PACK32 = 64;
    var VK_FORMAT_A2B10G10R10_SNORM_PACK32 = 65;
    var VK_FORMAT_A2B10G10R10_UINT_PACK32 = 68;
    var VK_FORMAT_A2B10G10R10_SINT_PACK32 = 69;
    var VK_FORMAT_R16_UNORM = 70;
    var VK_FORMAT_R16_SNORM = 71;
    var VK_FORMAT_R16_UINT = 74;
    var VK_FORMAT_R16_SINT = 75;
    var VK_FORMAT_R16_SFLOAT = 76;
    var VK_FORMAT_R16G16_UNORM = 77;
    var VK_FORMAT_R16G16_SNORM = 78;
    var VK_FORMAT_R16G16_UINT = 81;
    var VK_FORMAT_R16G16_SINT = 82;
    var VK_FORMAT_R16G16_SFLOAT = 83;
    var VK_FORMAT_R16G16B16_UNORM = 84;
    var VK_FORMAT_R16G16B16_SNORM = 85;
    var VK_FORMAT_R16G16B16_UINT = 88;
    var VK_FORMAT_R16G16B16_SINT = 89;
    var VK_FORMAT_R16G16B16_SFLOAT = 90;
    var VK_FORMAT_R16G16B16A16_UNORM = 91;
    var VK_FORMAT_R16G16B16A16_SNORM = 92;
    var VK_FORMAT_R16G16B16A16_UINT = 95;
    var VK_FORMAT_R16G16B16A16_SINT = 96;
    var VK_FORMAT_R16G16B16A16_SFLOAT = 97;
    var VK_FORMAT_R32_UINT = 98;
    var VK_FORMAT_R32_SINT = 99;
    var VK_FORMAT_R32_SFLOAT = 100;
    var VK_FORMAT_R32G32_UINT = 101;
    var VK_FORMAT_R32G32_SINT = 102;
    var VK_FORMAT_R32G32_SFLOAT = 103;
    var VK_FORMAT_R32G32B32_UINT = 104;
    var VK_FORMAT_R32G32B32_SINT = 105;
    var VK_FORMAT_R32G32B32_SFLOAT = 106;
    var VK_FORMAT_R32G32B32A32_UINT = 107;
    var VK_FORMAT_R32G32B32A32_SINT = 108;
    var VK_FORMAT_R32G32B32A32_SFLOAT = 109;
    var VK_FORMAT_R64_UINT = 110;
    var VK_FORMAT_R64_SINT = 111;
    var VK_FORMAT_R64_SFLOAT = 112;
    var VK_FORMAT_R64G64_UINT = 113;
    var VK_FORMAT_R64G64_SINT = 114;
    var VK_FORMAT_R64G64_SFLOAT = 115;
    var VK_FORMAT_R64G64B64_UINT = 116;
    var VK_FORMAT_R64G64B64_SINT = 117;
    var VK_FORMAT_R64G64B64_SFLOAT = 118;
    var VK_FORMAT_R64G64B64A64_UINT = 119;
    var VK_FORMAT_R64G64B64A64_SINT = 120;
    var VK_FORMAT_R64G64B64A64_SFLOAT = 121;
    var VK_FORMAT_B10G11R11_UFLOAT_PACK32 = 122;
    var VK_FORMAT_E5B9G9R9_UFLOAT_PACK32 = 123;
    var VK_FORMAT_D16_UNORM = 124;
    var VK_FORMAT_X8_D24_UNORM_PACK32 = 125;
    var VK_FORMAT_D32_SFLOAT = 126;
    var VK_FORMAT_S8_UINT = 127;
    var VK_FORMAT_D16_UNORM_S8_UINT = 128;
    var VK_FORMAT_D24_UNORM_S8_UINT = 129;
    var VK_FORMAT_D32_SFLOAT_S8_UINT = 130;
    var VK_FORMAT_BC1_RGB_UNORM_BLOCK = 131;
    var VK_FORMAT_BC1_RGB_SRGB_BLOCK = 132;
    var VK_FORMAT_BC1_RGBA_UNORM_BLOCK = 133;
    var VK_FORMAT_BC1_RGBA_SRGB_BLOCK = 134;
    var VK_FORMAT_BC2_UNORM_BLOCK = 135;
    var VK_FORMAT_BC2_SRGB_BLOCK = 136;
    var VK_FORMAT_BC3_UNORM_BLOCK = 137;
    var VK_FORMAT_BC3_SRGB_BLOCK = 138;
    var VK_FORMAT_BC4_UNORM_BLOCK = 139;
    var VK_FORMAT_BC4_SNORM_BLOCK = 140;
    var VK_FORMAT_BC5_UNORM_BLOCK = 141;
    var VK_FORMAT_BC5_SNORM_BLOCK = 142;
    var VK_FORMAT_BC6H_UFLOAT_BLOCK = 143;
    var VK_FORMAT_BC6H_SFLOAT_BLOCK = 144;
    var VK_FORMAT_BC7_UNORM_BLOCK = 145;
    var VK_FORMAT_BC7_SRGB_BLOCK = 146;
    var VK_FORMAT_ETC2_R8G8B8_UNORM_BLOCK = 147;
    var VK_FORMAT_ETC2_R8G8B8_SRGB_BLOCK = 148;
    var VK_FORMAT_ETC2_R8G8B8A1_UNORM_BLOCK = 149;
    var VK_FORMAT_ETC2_R8G8B8A1_SRGB_BLOCK = 150;
    var VK_FORMAT_ETC2_R8G8B8A8_UNORM_BLOCK = 151;
    var VK_FORMAT_ETC2_R8G8B8A8_SRGB_BLOCK = 152;
    var VK_FORMAT_EAC_R11_UNORM_BLOCK = 153;
    var VK_FORMAT_EAC_R11_SNORM_BLOCK = 154;
    var VK_FORMAT_EAC_R11G11_UNORM_BLOCK = 155;
    var VK_FORMAT_EAC_R11G11_SNORM_BLOCK = 156;
    var VK_FORMAT_ASTC_4x4_UNORM_BLOCK = 157;
    var VK_FORMAT_ASTC_4x4_SRGB_BLOCK = 158;
    var VK_FORMAT_ASTC_5x4_UNORM_BLOCK = 159;
    var VK_FORMAT_ASTC_5x4_SRGB_BLOCK = 160;
    var VK_FORMAT_ASTC_5x5_UNORM_BLOCK = 161;
    var VK_FORMAT_ASTC_5x5_SRGB_BLOCK = 162;
    var VK_FORMAT_ASTC_6x5_UNORM_BLOCK = 163;
    var VK_FORMAT_ASTC_6x5_SRGB_BLOCK = 164;
    var VK_FORMAT_ASTC_6x6_UNORM_BLOCK = 165;
    var VK_FORMAT_ASTC_6x6_SRGB_BLOCK = 166;
    var VK_FORMAT_ASTC_8x5_UNORM_BLOCK = 167;
    var VK_FORMAT_ASTC_8x5_SRGB_BLOCK = 168;
    var VK_FORMAT_ASTC_8x6_UNORM_BLOCK = 169;
    var VK_FORMAT_ASTC_8x6_SRGB_BLOCK = 170;
    var VK_FORMAT_ASTC_8x8_UNORM_BLOCK = 171;
    var VK_FORMAT_ASTC_8x8_SRGB_BLOCK = 172;
    var VK_FORMAT_ASTC_10x5_UNORM_BLOCK = 173;
    var VK_FORMAT_ASTC_10x5_SRGB_BLOCK = 174;
    var VK_FORMAT_ASTC_10x6_UNORM_BLOCK = 175;
    var VK_FORMAT_ASTC_10x6_SRGB_BLOCK = 176;
    var VK_FORMAT_ASTC_10x8_UNORM_BLOCK = 177;
    var VK_FORMAT_ASTC_10x8_SRGB_BLOCK = 178;
    var VK_FORMAT_ASTC_10x10_UNORM_BLOCK = 179;
    var VK_FORMAT_ASTC_10x10_SRGB_BLOCK = 180;
    var VK_FORMAT_ASTC_12x10_UNORM_BLOCK = 181;
    var VK_FORMAT_ASTC_12x10_SRGB_BLOCK = 182;
    var VK_FORMAT_ASTC_12x12_UNORM_BLOCK = 183;
    var VK_FORMAT_ASTC_12x12_SRGB_BLOCK = 184;
    var VK_FORMAT_R10X6_UNORM_PACK16 = 1000156007;
    var VK_FORMAT_R10X6G10X6_UNORM_2PACK16 = 1000156008;
    var VK_FORMAT_R10X6G10X6B10X6A10X6_UNORM_4PACK16 = 1000156009;
    var VK_FORMAT_G10X6B10X6G10X6R10X6_422_UNORM_4PACK16 = 1000156010;
    var VK_FORMAT_B10X6G10X6R10X6G10X6_422_UNORM_4PACK16 = 1000156011;
    var VK_FORMAT_R12X4_UNORM_PACK16 = 1000156017;
    var VK_FORMAT_R12X4G12X4_UNORM_2PACK16 = 1000156018;
    var VK_FORMAT_R12X4G12X4B12X4A12X4_UNORM_4PACK16 = 1000156019;
    var VK_FORMAT_G12X4B12X4G12X4R12X4_422_UNORM_4PACK16 = 1000156020;
    var VK_FORMAT_B12X4G12X4R12X4G12X4_422_UNORM_4PACK16 = 1000156021;
    var VK_FORMAT_PVRTC1_2BPP_UNORM_BLOCK_IMG = 1000054e3;
    var VK_FORMAT_PVRTC1_4BPP_UNORM_BLOCK_IMG = 1000054001;
    var VK_FORMAT_PVRTC2_2BPP_UNORM_BLOCK_IMG = 1000054002;
    var VK_FORMAT_PVRTC2_4BPP_UNORM_BLOCK_IMG = 1000054003;
    var VK_FORMAT_PVRTC1_2BPP_SRGB_BLOCK_IMG = 1000054004;
    var VK_FORMAT_PVRTC1_4BPP_SRGB_BLOCK_IMG = 1000054005;
    var VK_FORMAT_PVRTC2_2BPP_SRGB_BLOCK_IMG = 1000054006;
    var VK_FORMAT_PVRTC2_4BPP_SRGB_BLOCK_IMG = 1000054007;
    var VK_FORMAT_ASTC_4x4_SFLOAT_BLOCK_EXT = 1000066e3;
    var VK_FORMAT_ASTC_5x4_SFLOAT_BLOCK_EXT = 1000066001;
    var VK_FORMAT_ASTC_5x5_SFLOAT_BLOCK_EXT = 1000066002;
    var VK_FORMAT_ASTC_6x5_SFLOAT_BLOCK_EXT = 1000066003;
    var VK_FORMAT_ASTC_6x6_SFLOAT_BLOCK_EXT = 1000066004;
    var VK_FORMAT_ASTC_8x5_SFLOAT_BLOCK_EXT = 1000066005;
    var VK_FORMAT_ASTC_8x6_SFLOAT_BLOCK_EXT = 1000066006;
    var VK_FORMAT_ASTC_8x8_SFLOAT_BLOCK_EXT = 1000066007;
    var VK_FORMAT_ASTC_10x5_SFLOAT_BLOCK_EXT = 1000066008;
    var VK_FORMAT_ASTC_10x6_SFLOAT_BLOCK_EXT = 1000066009;
    var VK_FORMAT_ASTC_10x8_SFLOAT_BLOCK_EXT = 1000066010;
    var VK_FORMAT_ASTC_10x10_SFLOAT_BLOCK_EXT = 1000066011;
    var VK_FORMAT_ASTC_12x10_SFLOAT_BLOCK_EXT = 1000066012;
    var VK_FORMAT_ASTC_12x12_SFLOAT_BLOCK_EXT = 1000066013;
    var VK_FORMAT_A4R4G4B4_UNORM_PACK16_EXT = 100034e4;
    var VK_FORMAT_A4B4G4R4_UNORM_PACK16_EXT = 1000340001;
    function createDefaultContainer() {
      return {
        vkFormat: VK_FORMAT_UNDEFINED,
        typeSize: 1,
        pixelWidth: 0,
        pixelHeight: 0,
        pixelDepth: 0,
        layerCount: 0,
        faceCount: 1,
        levelCount: 0,
        supercompressionScheme: KHR_SUPERCOMPRESSION_NONE,
        levels: [],
        dataFormatDescriptor: [{
          vendorId: KHR_DF_VENDORID_KHRONOS,
          descriptorType: KHR_DF_KHR_DESCRIPTORTYPE_BASICFORMAT,
          versionNumber: KHR_DF_VERSION,
          colorModel: KHR_DF_MODEL_UNSPECIFIED,
          colorPrimaries: KHR_DF_PRIMARIES_BT709,
          transferFunction: KHR_DF_TRANSFER_SRGB,
          flags: KHR_DF_FLAG_ALPHA_STRAIGHT,
          texelBlockDimension: [0, 0, 0, 0],
          bytesPlane: [0, 0, 0, 0, 0, 0, 0, 0],
          samples: []
        }],
        keyValue: {},
        globalData: null
      };
    }
    var BufferReader = class {
      constructor(data, byteOffset, byteLength, littleEndian) {
        this._dataView = void 0;
        this._littleEndian = void 0;
        this._offset = void 0;
        this._dataView = new DataView(data.buffer, data.byteOffset + byteOffset, byteLength);
        this._littleEndian = littleEndian;
        this._offset = 0;
      }
      _nextUint8() {
        const value = this._dataView.getUint8(this._offset);
        this._offset += 1;
        return value;
      }
      _nextUint16() {
        const value = this._dataView.getUint16(this._offset, this._littleEndian);
        this._offset += 2;
        return value;
      }
      _nextUint32() {
        const value = this._dataView.getUint32(this._offset, this._littleEndian);
        this._offset += 4;
        return value;
      }
      _nextUint64() {
        const left = this._dataView.getUint32(this._offset, this._littleEndian);
        const right = this._dataView.getUint32(this._offset + 4, this._littleEndian);
        const value = left + 2 ** 32 * right;
        this._offset += 8;
        return value;
      }
      _nextInt32() {
        const value = this._dataView.getInt32(this._offset, this._littleEndian);
        this._offset += 4;
        return value;
      }
      _nextUint8Array(len) {
        const value = new Uint8Array(this._dataView.buffer, this._dataView.byteOffset + this._offset, len);
        this._offset += len;
        return value;
      }
      _skip(bytes) {
        this._offset += bytes;
        return this;
      }
      _scan(maxByteLength, term = 0) {
        const byteOffset = this._offset;
        let byteLength = 0;
        while (this._dataView.getUint8(this._offset) !== term && byteLength < maxByteLength) {
          byteLength++;
          this._offset++;
        }
        if (byteLength < maxByteLength) this._offset++;
        return new Uint8Array(this._dataView.buffer, this._dataView.byteOffset + byteOffset, byteLength);
      }
    };
    var KTX_WRITER = `KTX-Parse v${"1.1.0"}`;
    var NUL = new Uint8Array([0]);
    var KTX2_ID = [
      // '´', 'K', 'T', 'X', '2', '0', 'ª', '\r', '\n', '\x1A', '\n'
      171,
      75,
      84,
      88,
      32,
      50,
      48,
      187,
      13,
      10,
      26,
      10
    ];
    var HEADER_BYTE_LENGTH = 68;
    function encodeText(text) {
      return new TextEncoder().encode(text);
    }
    function decodeText(buffer) {
      return new TextDecoder().decode(buffer);
    }
    function concat(buffers) {
      let totalByteLength = 0;
      for (const buffer of buffers) {
        totalByteLength += buffer.byteLength;
      }
      const result = new Uint8Array(totalByteLength);
      let byteOffset = 0;
      for (const buffer of buffers) {
        result.set(new Uint8Array(buffer), byteOffset);
        byteOffset += buffer.byteLength;
      }
      return result;
    }
    function leastCommonMultiple(a, b) {
      const max = Math.max(a, b);
      const min = Math.min(a, b);
      let lcm = max;
      while (lcm % min !== 0) {
        lcm += max;
      }
      return lcm;
    }
    function getPadding(v, n = 4) {
      return Math.ceil(v / n) * n - v;
    }
    function getBlockByteLength(container) {
      return container.levels[0].levelData.byteLength / getBlockCount(container, 0);
    }
    function getBlockCount(container, levelIndex) {
      let blockCount = 1;
      const pixelDimensions = [container.pixelWidth, container.pixelHeight, container.pixelDepth];
      const blockDimensions = getBlockDimensions(container);
      for (let i = 0; i < 3; i++) {
        if (pixelDimensions[i] > 0) {
          const dimBlockCount = Math.ceil(Math.floor(pixelDimensions[i] * 2 ** -levelIndex) / blockDimensions[i]);
          blockCount *= Math.max(1, dimBlockCount);
        }
      }
      if (container.layerCount > 0) {
        blockCount *= container.layerCount;
      }
      if (container.faceCount > 0) {
        blockCount *= container.faceCount;
      }
      return blockCount;
    }
    function getBlockDimensions(container) {
      const [x, y, z] = container.dataFormatDescriptor[0].texelBlockDimension;
      return [x + 1, y + 1, z + 1];
    }
    function read(data) {
      const id = new Uint8Array(data.buffer, data.byteOffset, KTX2_ID.length);
      if (id[0] !== KTX2_ID[0] || // '´'
      id[1] !== KTX2_ID[1] || // 'K'
      id[2] !== KTX2_ID[2] || // 'T'
      id[3] !== KTX2_ID[3] || // 'X'
      id[4] !== KTX2_ID[4] || // ' '
      id[5] !== KTX2_ID[5] || // '2'
      id[6] !== KTX2_ID[6] || // '0'
      id[7] !== KTX2_ID[7] || // 'ª'
      id[8] !== KTX2_ID[8] || // '\r'
      id[9] !== KTX2_ID[9] || // '\n'
      id[10] !== KTX2_ID[10] || // '\x1A'
      id[11] !== KTX2_ID[11]) {
        throw new Error("Missing KTX 2.0 identifier.");
      }
      const container = createDefaultContainer();
      const headerByteLength = 17 * Uint32Array.BYTES_PER_ELEMENT;
      const headerReader = new BufferReader(data, KTX2_ID.length, headerByteLength, true);
      container.vkFormat = headerReader._nextUint32();
      container.typeSize = headerReader._nextUint32();
      container.pixelWidth = headerReader._nextUint32();
      container.pixelHeight = headerReader._nextUint32();
      container.pixelDepth = headerReader._nextUint32();
      container.layerCount = headerReader._nextUint32();
      container.faceCount = headerReader._nextUint32();
      container.levelCount = headerReader._nextUint32();
      container.supercompressionScheme = headerReader._nextUint32();
      const dfdByteOffset = headerReader._nextUint32();
      const dfdByteLength = headerReader._nextUint32();
      const kvdByteOffset = headerReader._nextUint32();
      const kvdByteLength = headerReader._nextUint32();
      const sgdByteOffset = headerReader._nextUint64();
      const sgdByteLength = headerReader._nextUint64();
      const levelByteLength = Math.max(container.levelCount, 1) * 3 * 8;
      const levelReader = new BufferReader(data, KTX2_ID.length + headerByteLength, levelByteLength, true);
      for (let i = 0, il = Math.max(container.levelCount, 1); i < il; i++) {
        container.levels.push({
          levelData: new Uint8Array(data.buffer, data.byteOffset + levelReader._nextUint64(), levelReader._nextUint64()),
          uncompressedByteLength: levelReader._nextUint64()
        });
      }
      const dfdReader = new BufferReader(data, dfdByteOffset, dfdByteLength, true);
      dfdReader._skip(4);
      const vendorId = dfdReader._nextUint16();
      const descriptorType = dfdReader._nextUint16();
      const versionNumber = dfdReader._nextUint16();
      const descriptorBlockSize = dfdReader._nextUint16();
      const colorModel = dfdReader._nextUint8();
      const colorPrimaries = dfdReader._nextUint8();
      const transferFunction = dfdReader._nextUint8();
      const flags = dfdReader._nextUint8();
      const texelBlockDimension = [dfdReader._nextUint8(), dfdReader._nextUint8(), dfdReader._nextUint8(), dfdReader._nextUint8()];
      const bytesPlane = [dfdReader._nextUint8(), dfdReader._nextUint8(), dfdReader._nextUint8(), dfdReader._nextUint8(), dfdReader._nextUint8(), dfdReader._nextUint8(), dfdReader._nextUint8(), dfdReader._nextUint8()];
      const samples = [];
      const dfd = {
        vendorId,
        descriptorType,
        versionNumber,
        colorModel,
        colorPrimaries,
        transferFunction,
        flags,
        texelBlockDimension,
        bytesPlane,
        samples
      };
      const sampleStart = 6;
      const sampleWords = 4;
      const numSamples = (descriptorBlockSize / 4 - sampleStart) / sampleWords;
      for (let i = 0; i < numSamples; i++) {
        const sample = {
          bitOffset: dfdReader._nextUint16(),
          bitLength: dfdReader._nextUint8(),
          channelType: dfdReader._nextUint8(),
          samplePosition: [dfdReader._nextUint8(), dfdReader._nextUint8(), dfdReader._nextUint8(), dfdReader._nextUint8()],
          sampleLower: Number.NEGATIVE_INFINITY,
          sampleUpper: Number.POSITIVE_INFINITY
        };
        if (sample.channelType & KHR_DF_SAMPLE_DATATYPE_SIGNED) {
          sample.sampleLower = dfdReader._nextInt32();
          sample.sampleUpper = dfdReader._nextInt32();
        } else {
          sample.sampleLower = dfdReader._nextUint32();
          sample.sampleUpper = dfdReader._nextUint32();
        }
        dfd.samples[i] = sample;
      }
      container.dataFormatDescriptor.length = 0;
      container.dataFormatDescriptor.push(dfd);
      const kvdReader = new BufferReader(data, kvdByteOffset, kvdByteLength, true);
      while (kvdReader._offset < kvdByteLength) {
        const keyValueByteLength = kvdReader._nextUint32();
        const keyData = kvdReader._scan(keyValueByteLength);
        const key = decodeText(keyData);
        container.keyValue[key] = kvdReader._nextUint8Array(keyValueByteLength - keyData.byteLength - 1);
        if (key.match(/^ktx/i)) {
          const text = decodeText(container.keyValue[key]);
          container.keyValue[key] = text.substring(0, text.lastIndexOf("\0"));
        }
        const kvPadding = keyValueByteLength % 4 ? 4 - keyValueByteLength % 4 : 0;
        kvdReader._skip(kvPadding);
      }
      if (sgdByteLength <= 0) return container;
      const sgdReader = new BufferReader(data, sgdByteOffset, sgdByteLength, true);
      const endpointCount = sgdReader._nextUint16();
      const selectorCount = sgdReader._nextUint16();
      const endpointsByteLength = sgdReader._nextUint32();
      const selectorsByteLength = sgdReader._nextUint32();
      const tablesByteLength = sgdReader._nextUint32();
      const extendedByteLength = sgdReader._nextUint32();
      const imageDescs = [];
      for (let i = 0, il = Math.max(container.levelCount, 1); i < il; i++) {
        imageDescs.push({
          imageFlags: sgdReader._nextUint32(),
          rgbSliceByteOffset: sgdReader._nextUint32(),
          rgbSliceByteLength: sgdReader._nextUint32(),
          alphaSliceByteOffset: sgdReader._nextUint32(),
          alphaSliceByteLength: sgdReader._nextUint32()
        });
      }
      const endpointsByteOffset = sgdByteOffset + sgdReader._offset;
      const selectorsByteOffset = endpointsByteOffset + endpointsByteLength;
      const tablesByteOffset = selectorsByteOffset + selectorsByteLength;
      const extendedByteOffset = tablesByteOffset + tablesByteLength;
      const endpointsData = new Uint8Array(data.buffer, data.byteOffset + endpointsByteOffset, endpointsByteLength);
      const selectorsData = new Uint8Array(data.buffer, data.byteOffset + selectorsByteOffset, selectorsByteLength);
      const tablesData = new Uint8Array(data.buffer, data.byteOffset + tablesByteOffset, tablesByteLength);
      const extendedData = new Uint8Array(data.buffer, data.byteOffset + extendedByteOffset, extendedByteLength);
      container.globalData = {
        endpointCount,
        selectorCount,
        imageDescs,
        endpointsData,
        selectorsData,
        tablesData,
        extendedData
      };
      return container;
    }
    var DEFAULT_OPTIONS = {
      keepWriter: false
    };
    function write(container, options = {}) {
      options = {
        ...DEFAULT_OPTIONS,
        ...options
      };
      let sgdBuffer = new ArrayBuffer(0);
      if (container.globalData) {
        const sgdHeaderBuffer = new ArrayBuffer(20 + container.globalData.imageDescs.length * 5 * 4);
        const sgdHeaderView = new DataView(sgdHeaderBuffer);
        sgdHeaderView.setUint16(0, container.globalData.endpointCount, true);
        sgdHeaderView.setUint16(2, container.globalData.selectorCount, true);
        sgdHeaderView.setUint32(4, container.globalData.endpointsData.byteLength, true);
        sgdHeaderView.setUint32(8, container.globalData.selectorsData.byteLength, true);
        sgdHeaderView.setUint32(12, container.globalData.tablesData.byteLength, true);
        sgdHeaderView.setUint32(16, container.globalData.extendedData.byteLength, true);
        for (let i = 0; i < container.globalData.imageDescs.length; i++) {
          const imageDesc = container.globalData.imageDescs[i];
          sgdHeaderView.setUint32(20 + i * 5 * 4 + 0, imageDesc.imageFlags, true);
          sgdHeaderView.setUint32(20 + i * 5 * 4 + 4, imageDesc.rgbSliceByteOffset, true);
          sgdHeaderView.setUint32(20 + i * 5 * 4 + 8, imageDesc.rgbSliceByteLength, true);
          sgdHeaderView.setUint32(20 + i * 5 * 4 + 12, imageDesc.alphaSliceByteOffset, true);
          sgdHeaderView.setUint32(20 + i * 5 * 4 + 16, imageDesc.alphaSliceByteLength, true);
        }
        sgdBuffer = concat([sgdHeaderBuffer, container.globalData.endpointsData, container.globalData.selectorsData, container.globalData.tablesData, container.globalData.extendedData]);
      }
      const keyValueData = [];
      const keyValueList = Object.entries({
        ...container.keyValue,
        ...!options.keepWriter && {
          KTXwriter: KTX_WRITER
        }
      });
      keyValueList.sort((a, b) => a[0] > b[0] ? 1 : -1);
      for (const [key, value] of keyValueList) {
        const keyData = encodeText(key);
        const valueData = typeof value === "string" ? concat([encodeText(value), NUL]) : value;
        const kvByteLength = keyData.byteLength + 1 + valueData.byteLength;
        const kvPadding = getPadding(kvByteLength, 4);
        keyValueData.push(concat([
          new Uint32Array([kvByteLength]),
          keyData,
          NUL,
          valueData,
          new Uint8Array(kvPadding).fill(0)
          // align(4)
        ]));
      }
      const kvdBuffer = concat(keyValueData);
      if (container.dataFormatDescriptor.length !== 1 || container.dataFormatDescriptor[0].descriptorType !== KHR_DF_KHR_DESCRIPTORTYPE_BASICFORMAT) {
        throw new Error("Only BASICFORMAT Data Format Descriptor output supported.");
      }
      const dfd = container.dataFormatDescriptor[0];
      const dfdBuffer = new ArrayBuffer(28 + dfd.samples.length * 16);
      const dfdView = new DataView(dfdBuffer);
      const descriptorBlockSize = 24 + dfd.samples.length * 16;
      dfdView.setUint32(0, dfdBuffer.byteLength, true);
      dfdView.setUint16(4, dfd.vendorId, true);
      dfdView.setUint16(6, dfd.descriptorType, true);
      dfdView.setUint16(8, dfd.versionNumber, true);
      dfdView.setUint16(10, descriptorBlockSize, true);
      dfdView.setUint8(12, dfd.colorModel);
      dfdView.setUint8(13, dfd.colorPrimaries);
      dfdView.setUint8(14, dfd.transferFunction);
      dfdView.setUint8(15, dfd.flags);
      if (!Array.isArray(dfd.texelBlockDimension)) {
        throw new Error("texelBlockDimension is now an array. For dimensionality `d`, set `d - 1`.");
      }
      dfdView.setUint8(16, dfd.texelBlockDimension[0]);
      dfdView.setUint8(17, dfd.texelBlockDimension[1]);
      dfdView.setUint8(18, dfd.texelBlockDimension[2]);
      dfdView.setUint8(19, dfd.texelBlockDimension[3]);
      for (let i = 0; i < 8; i++) dfdView.setUint8(20 + i, dfd.bytesPlane[i]);
      for (let i = 0; i < dfd.samples.length; i++) {
        const sample = dfd.samples[i];
        const sampleByteOffset = 28 + i * 16;
        dfdView.setUint16(sampleByteOffset + 0, sample.bitOffset, true);
        dfdView.setUint8(sampleByteOffset + 2, sample.bitLength);
        dfdView.setUint8(sampleByteOffset + 3, sample.channelType);
        dfdView.setUint8(sampleByteOffset + 4, sample.samplePosition[0]);
        dfdView.setUint8(sampleByteOffset + 5, sample.samplePosition[1]);
        dfdView.setUint8(sampleByteOffset + 6, sample.samplePosition[2]);
        dfdView.setUint8(sampleByteOffset + 7, sample.samplePosition[3]);
        if (sample.channelType & KHR_DF_SAMPLE_DATATYPE_SIGNED) {
          dfdView.setInt32(sampleByteOffset + 8, sample.sampleLower, true);
          dfdView.setInt32(sampleByteOffset + 12, sample.sampleUpper, true);
        } else {
          dfdView.setUint32(sampleByteOffset + 8, sample.sampleLower, true);
          dfdView.setUint32(sampleByteOffset + 12, sample.sampleUpper, true);
        }
      }
      const dfdByteOffset = KTX2_ID.length + HEADER_BYTE_LENGTH + container.levels.length * 3 * 8;
      const kvdByteOffset = dfdByteOffset + dfdBuffer.byteLength;
      let sgdByteOffset = sgdBuffer.byteLength > 0 ? kvdByteOffset + kvdBuffer.byteLength : 0;
      if (sgdByteOffset % 8) sgdByteOffset += 8 - sgdByteOffset % 8;
      const levelData = [];
      const levelIndex = new DataView(new ArrayBuffer(container.levels.length * 3 * 8));
      const levelDataByteOffsets = new Uint32Array(container.levels.length);
      let levelAlign = 0;
      if (container.supercompressionScheme === KHR_SUPERCOMPRESSION_NONE) {
        levelAlign = leastCommonMultiple(getBlockByteLength(container), 4);
      }
      let levelDataByteOffset = (sgdByteOffset || kvdByteOffset + kvdBuffer.byteLength) + sgdBuffer.byteLength;
      for (let i = container.levels.length - 1; i >= 0; i--) {
        if (levelDataByteOffset % levelAlign) {
          const paddingBytes = getPadding(levelDataByteOffset, levelAlign);
          levelData.push(new Uint8Array(paddingBytes));
          levelDataByteOffset += paddingBytes;
        }
        const level = container.levels[i];
        levelData.push(level.levelData);
        levelDataByteOffsets[i] = levelDataByteOffset;
        levelDataByteOffset += level.levelData.byteLength;
      }
      for (let i = 0; i < container.levels.length; i++) {
        const level = container.levels[i];
        levelIndex.setBigUint64(i * 24 + 0, BigInt(levelDataByteOffsets[i]), true);
        levelIndex.setBigUint64(i * 24 + 8, BigInt(level.levelData.byteLength), true);
        levelIndex.setBigUint64(i * 24 + 16, BigInt(level.uncompressedByteLength), true);
      }
      const headerBuffer = new ArrayBuffer(HEADER_BYTE_LENGTH);
      const headerView = new DataView(headerBuffer);
      headerView.setUint32(0, container.vkFormat, true);
      headerView.setUint32(4, container.typeSize, true);
      headerView.setUint32(8, container.pixelWidth, true);
      headerView.setUint32(12, container.pixelHeight, true);
      headerView.setUint32(16, container.pixelDepth, true);
      headerView.setUint32(20, container.layerCount, true);
      headerView.setUint32(24, container.faceCount, true);
      headerView.setUint32(28, container.levelCount, true);
      headerView.setUint32(32, container.supercompressionScheme, true);
      headerView.setUint32(36, dfdByteOffset, true);
      headerView.setUint32(40, dfdBuffer.byteLength, true);
      headerView.setUint32(44, kvdByteOffset, true);
      headerView.setUint32(48, kvdBuffer.byteLength, true);
      headerView.setBigUint64(52, BigInt(sgdBuffer.byteLength > 0 ? sgdByteOffset : 0), true);
      headerView.setBigUint64(60, BigInt(sgdBuffer.byteLength), true);
      return new Uint8Array(concat([new Uint8Array(KTX2_ID).buffer, headerBuffer, levelIndex.buffer, dfdBuffer, kvdBuffer, sgdByteOffset > 0 ? new ArrayBuffer(sgdByteOffset - (kvdByteOffset + kvdBuffer.byteLength)) : new ArrayBuffer(0), sgdBuffer, ...levelData]));
    }
    exports2.KHR_DF_CHANNEL_RGBSDA_ALPHA = KHR_DF_CHANNEL_RGBSDA_ALPHA;
    exports2.KHR_DF_CHANNEL_RGBSDA_BLUE = KHR_DF_CHANNEL_RGBSDA_BLUE;
    exports2.KHR_DF_CHANNEL_RGBSDA_DEPTH = KHR_DF_CHANNEL_RGBSDA_DEPTH;
    exports2.KHR_DF_CHANNEL_RGBSDA_GREEN = KHR_DF_CHANNEL_RGBSDA_GREEN;
    exports2.KHR_DF_CHANNEL_RGBSDA_RED = KHR_DF_CHANNEL_RGBSDA_RED;
    exports2.KHR_DF_CHANNEL_RGBSDA_STENCIL = KHR_DF_CHANNEL_RGBSDA_STENCIL;
    exports2.KHR_DF_FLAG_ALPHA_PREMULTIPLIED = KHR_DF_FLAG_ALPHA_PREMULTIPLIED;
    exports2.KHR_DF_FLAG_ALPHA_STRAIGHT = KHR_DF_FLAG_ALPHA_STRAIGHT;
    exports2.KHR_DF_KHR_DESCRIPTORTYPE_BASICFORMAT = KHR_DF_KHR_DESCRIPTORTYPE_BASICFORMAT;
    exports2.KHR_DF_MODEL_ASTC = KHR_DF_MODEL_ASTC;
    exports2.KHR_DF_MODEL_ETC1 = KHR_DF_MODEL_ETC1;
    exports2.KHR_DF_MODEL_ETC1S = KHR_DF_MODEL_ETC1S;
    exports2.KHR_DF_MODEL_ETC2 = KHR_DF_MODEL_ETC2;
    exports2.KHR_DF_MODEL_RGBSDA = KHR_DF_MODEL_RGBSDA;
    exports2.KHR_DF_MODEL_UASTC = KHR_DF_MODEL_UASTC;
    exports2.KHR_DF_MODEL_UNSPECIFIED = KHR_DF_MODEL_UNSPECIFIED;
    exports2.KHR_DF_PRIMARIES_ACES = KHR_DF_PRIMARIES_ACES;
    exports2.KHR_DF_PRIMARIES_ACESCC = KHR_DF_PRIMARIES_ACESCC;
    exports2.KHR_DF_PRIMARIES_ADOBERGB = KHR_DF_PRIMARIES_ADOBERGB;
    exports2.KHR_DF_PRIMARIES_BT2020 = KHR_DF_PRIMARIES_BT2020;
    exports2.KHR_DF_PRIMARIES_BT601_EBU = KHR_DF_PRIMARIES_BT601_EBU;
    exports2.KHR_DF_PRIMARIES_BT601_SMPTE = KHR_DF_PRIMARIES_BT601_SMPTE;
    exports2.KHR_DF_PRIMARIES_BT709 = KHR_DF_PRIMARIES_BT709;
    exports2.KHR_DF_PRIMARIES_CIEXYZ = KHR_DF_PRIMARIES_CIEXYZ;
    exports2.KHR_DF_PRIMARIES_DISPLAYP3 = KHR_DF_PRIMARIES_DISPLAYP3;
    exports2.KHR_DF_PRIMARIES_NTSC1953 = KHR_DF_PRIMARIES_NTSC1953;
    exports2.KHR_DF_PRIMARIES_PAL525 = KHR_DF_PRIMARIES_PAL525;
    exports2.KHR_DF_PRIMARIES_UNSPECIFIED = KHR_DF_PRIMARIES_UNSPECIFIED;
    exports2.KHR_DF_SAMPLE_DATATYPE_EXPONENT = KHR_DF_SAMPLE_DATATYPE_EXPONENT;
    exports2.KHR_DF_SAMPLE_DATATYPE_FLOAT = KHR_DF_SAMPLE_DATATYPE_FLOAT;
    exports2.KHR_DF_SAMPLE_DATATYPE_LINEAR = KHR_DF_SAMPLE_DATATYPE_LINEAR;
    exports2.KHR_DF_SAMPLE_DATATYPE_SIGNED = KHR_DF_SAMPLE_DATATYPE_SIGNED;
    exports2.KHR_DF_TRANSFER_ACESCC = KHR_DF_TRANSFER_ACESCC;
    exports2.KHR_DF_TRANSFER_ACESCCT = KHR_DF_TRANSFER_ACESCCT;
    exports2.KHR_DF_TRANSFER_ADOBERGB = KHR_DF_TRANSFER_ADOBERGB;
    exports2.KHR_DF_TRANSFER_BT1886 = KHR_DF_TRANSFER_BT1886;
    exports2.KHR_DF_TRANSFER_DCIP3 = KHR_DF_TRANSFER_DCIP3;
    exports2.KHR_DF_TRANSFER_HLG_EOTF = KHR_DF_TRANSFER_HLG_EOTF;
    exports2.KHR_DF_TRANSFER_HLG_OETF = KHR_DF_TRANSFER_HLG_OETF;
    exports2.KHR_DF_TRANSFER_ITU = KHR_DF_TRANSFER_ITU;
    exports2.KHR_DF_TRANSFER_LINEAR = KHR_DF_TRANSFER_LINEAR;
    exports2.KHR_DF_TRANSFER_NTSC = KHR_DF_TRANSFER_NTSC;
    exports2.KHR_DF_TRANSFER_PAL625_EOTF = KHR_DF_TRANSFER_PAL625_EOTF;
    exports2.KHR_DF_TRANSFER_PAL_OETF = KHR_DF_TRANSFER_PAL_OETF;
    exports2.KHR_DF_TRANSFER_PQ_EOTF = KHR_DF_TRANSFER_PQ_EOTF;
    exports2.KHR_DF_TRANSFER_PQ_OETF = KHR_DF_TRANSFER_PQ_OETF;
    exports2.KHR_DF_TRANSFER_SLOG = KHR_DF_TRANSFER_SLOG;
    exports2.KHR_DF_TRANSFER_SLOG2 = KHR_DF_TRANSFER_SLOG2;
    exports2.KHR_DF_TRANSFER_SRGB = KHR_DF_TRANSFER_SRGB;
    exports2.KHR_DF_TRANSFER_ST240 = KHR_DF_TRANSFER_ST240;
    exports2.KHR_DF_TRANSFER_UNSPECIFIED = KHR_DF_TRANSFER_UNSPECIFIED;
    exports2.KHR_DF_VENDORID_KHRONOS = KHR_DF_VENDORID_KHRONOS;
    exports2.KHR_DF_VERSION = KHR_DF_VERSION;
    exports2.KHR_SUPERCOMPRESSION_BASISLZ = KHR_SUPERCOMPRESSION_BASISLZ;
    exports2.KHR_SUPERCOMPRESSION_NONE = KHR_SUPERCOMPRESSION_NONE;
    exports2.KHR_SUPERCOMPRESSION_ZLIB = KHR_SUPERCOMPRESSION_ZLIB;
    exports2.KHR_SUPERCOMPRESSION_ZSTD = KHR_SUPERCOMPRESSION_ZSTD;
    exports2.VK_FORMAT_A1R5G5B5_UNORM_PACK16 = VK_FORMAT_A1R5G5B5_UNORM_PACK16;
    exports2.VK_FORMAT_A2B10G10R10_SINT_PACK32 = VK_FORMAT_A2B10G10R10_SINT_PACK32;
    exports2.VK_FORMAT_A2B10G10R10_SNORM_PACK32 = VK_FORMAT_A2B10G10R10_SNORM_PACK32;
    exports2.VK_FORMAT_A2B10G10R10_UINT_PACK32 = VK_FORMAT_A2B10G10R10_UINT_PACK32;
    exports2.VK_FORMAT_A2B10G10R10_UNORM_PACK32 = VK_FORMAT_A2B10G10R10_UNORM_PACK32;
    exports2.VK_FORMAT_A2R10G10B10_SINT_PACK32 = VK_FORMAT_A2R10G10B10_SINT_PACK32;
    exports2.VK_FORMAT_A2R10G10B10_SNORM_PACK32 = VK_FORMAT_A2R10G10B10_SNORM_PACK32;
    exports2.VK_FORMAT_A2R10G10B10_UINT_PACK32 = VK_FORMAT_A2R10G10B10_UINT_PACK32;
    exports2.VK_FORMAT_A2R10G10B10_UNORM_PACK32 = VK_FORMAT_A2R10G10B10_UNORM_PACK32;
    exports2.VK_FORMAT_A4B4G4R4_UNORM_PACK16_EXT = VK_FORMAT_A4B4G4R4_UNORM_PACK16_EXT;
    exports2.VK_FORMAT_A4R4G4B4_UNORM_PACK16_EXT = VK_FORMAT_A4R4G4B4_UNORM_PACK16_EXT;
    exports2.VK_FORMAT_ASTC_10x10_SFLOAT_BLOCK_EXT = VK_FORMAT_ASTC_10x10_SFLOAT_BLOCK_EXT;
    exports2.VK_FORMAT_ASTC_10x10_SRGB_BLOCK = VK_FORMAT_ASTC_10x10_SRGB_BLOCK;
    exports2.VK_FORMAT_ASTC_10x10_UNORM_BLOCK = VK_FORMAT_ASTC_10x10_UNORM_BLOCK;
    exports2.VK_FORMAT_ASTC_10x5_SFLOAT_BLOCK_EXT = VK_FORMAT_ASTC_10x5_SFLOAT_BLOCK_EXT;
    exports2.VK_FORMAT_ASTC_10x5_SRGB_BLOCK = VK_FORMAT_ASTC_10x5_SRGB_BLOCK;
    exports2.VK_FORMAT_ASTC_10x5_UNORM_BLOCK = VK_FORMAT_ASTC_10x5_UNORM_BLOCK;
    exports2.VK_FORMAT_ASTC_10x6_SFLOAT_BLOCK_EXT = VK_FORMAT_ASTC_10x6_SFLOAT_BLOCK_EXT;
    exports2.VK_FORMAT_ASTC_10x6_SRGB_BLOCK = VK_FORMAT_ASTC_10x6_SRGB_BLOCK;
    exports2.VK_FORMAT_ASTC_10x6_UNORM_BLOCK = VK_FORMAT_ASTC_10x6_UNORM_BLOCK;
    exports2.VK_FORMAT_ASTC_10x8_SFLOAT_BLOCK_EXT = VK_FORMAT_ASTC_10x8_SFLOAT_BLOCK_EXT;
    exports2.VK_FORMAT_ASTC_10x8_SRGB_BLOCK = VK_FORMAT_ASTC_10x8_SRGB_BLOCK;
    exports2.VK_FORMAT_ASTC_10x8_UNORM_BLOCK = VK_FORMAT_ASTC_10x8_UNORM_BLOCK;
    exports2.VK_FORMAT_ASTC_12x10_SFLOAT_BLOCK_EXT = VK_FORMAT_ASTC_12x10_SFLOAT_BLOCK_EXT;
    exports2.VK_FORMAT_ASTC_12x10_SRGB_BLOCK = VK_FORMAT_ASTC_12x10_SRGB_BLOCK;
    exports2.VK_FORMAT_ASTC_12x10_UNORM_BLOCK = VK_FORMAT_ASTC_12x10_UNORM_BLOCK;
    exports2.VK_FORMAT_ASTC_12x12_SFLOAT_BLOCK_EXT = VK_FORMAT_ASTC_12x12_SFLOAT_BLOCK_EXT;
    exports2.VK_FORMAT_ASTC_12x12_SRGB_BLOCK = VK_FORMAT_ASTC_12x12_SRGB_BLOCK;
    exports2.VK_FORMAT_ASTC_12x12_UNORM_BLOCK = VK_FORMAT_ASTC_12x12_UNORM_BLOCK;
    exports2.VK_FORMAT_ASTC_4x4_SFLOAT_BLOCK_EXT = VK_FORMAT_ASTC_4x4_SFLOAT_BLOCK_EXT;
    exports2.VK_FORMAT_ASTC_4x4_SRGB_BLOCK = VK_FORMAT_ASTC_4x4_SRGB_BLOCK;
    exports2.VK_FORMAT_ASTC_4x4_UNORM_BLOCK = VK_FORMAT_ASTC_4x4_UNORM_BLOCK;
    exports2.VK_FORMAT_ASTC_5x4_SFLOAT_BLOCK_EXT = VK_FORMAT_ASTC_5x4_SFLOAT_BLOCK_EXT;
    exports2.VK_FORMAT_ASTC_5x4_SRGB_BLOCK = VK_FORMAT_ASTC_5x4_SRGB_BLOCK;
    exports2.VK_FORMAT_ASTC_5x4_UNORM_BLOCK = VK_FORMAT_ASTC_5x4_UNORM_BLOCK;
    exports2.VK_FORMAT_ASTC_5x5_SFLOAT_BLOCK_EXT = VK_FORMAT_ASTC_5x5_SFLOAT_BLOCK_EXT;
    exports2.VK_FORMAT_ASTC_5x5_SRGB_BLOCK = VK_FORMAT_ASTC_5x5_SRGB_BLOCK;
    exports2.VK_FORMAT_ASTC_5x5_UNORM_BLOCK = VK_FORMAT_ASTC_5x5_UNORM_BLOCK;
    exports2.VK_FORMAT_ASTC_6x5_SFLOAT_BLOCK_EXT = VK_FORMAT_ASTC_6x5_SFLOAT_BLOCK_EXT;
    exports2.VK_FORMAT_ASTC_6x5_SRGB_BLOCK = VK_FORMAT_ASTC_6x5_SRGB_BLOCK;
    exports2.VK_FORMAT_ASTC_6x5_UNORM_BLOCK = VK_FORMAT_ASTC_6x5_UNORM_BLOCK;
    exports2.VK_FORMAT_ASTC_6x6_SFLOAT_BLOCK_EXT = VK_FORMAT_ASTC_6x6_SFLOAT_BLOCK_EXT;
    exports2.VK_FORMAT_ASTC_6x6_SRGB_BLOCK = VK_FORMAT_ASTC_6x6_SRGB_BLOCK;
    exports2.VK_FORMAT_ASTC_6x6_UNORM_BLOCK = VK_FORMAT_ASTC_6x6_UNORM_BLOCK;
    exports2.VK_FORMAT_ASTC_8x5_SFLOAT_BLOCK_EXT = VK_FORMAT_ASTC_8x5_SFLOAT_BLOCK_EXT;
    exports2.VK_FORMAT_ASTC_8x5_SRGB_BLOCK = VK_FORMAT_ASTC_8x5_SRGB_BLOCK;
    exports2.VK_FORMAT_ASTC_8x5_UNORM_BLOCK = VK_FORMAT_ASTC_8x5_UNORM_BLOCK;
    exports2.VK_FORMAT_ASTC_8x6_SFLOAT_BLOCK_EXT = VK_FORMAT_ASTC_8x6_SFLOAT_BLOCK_EXT;
    exports2.VK_FORMAT_ASTC_8x6_SRGB_BLOCK = VK_FORMAT_ASTC_8x6_SRGB_BLOCK;
    exports2.VK_FORMAT_ASTC_8x6_UNORM_BLOCK = VK_FORMAT_ASTC_8x6_UNORM_BLOCK;
    exports2.VK_FORMAT_ASTC_8x8_SFLOAT_BLOCK_EXT = VK_FORMAT_ASTC_8x8_SFLOAT_BLOCK_EXT;
    exports2.VK_FORMAT_ASTC_8x8_SRGB_BLOCK = VK_FORMAT_ASTC_8x8_SRGB_BLOCK;
    exports2.VK_FORMAT_ASTC_8x8_UNORM_BLOCK = VK_FORMAT_ASTC_8x8_UNORM_BLOCK;
    exports2.VK_FORMAT_B10G11R11_UFLOAT_PACK32 = VK_FORMAT_B10G11R11_UFLOAT_PACK32;
    exports2.VK_FORMAT_B10X6G10X6R10X6G10X6_422_UNORM_4PACK16 = VK_FORMAT_B10X6G10X6R10X6G10X6_422_UNORM_4PACK16;
    exports2.VK_FORMAT_B12X4G12X4R12X4G12X4_422_UNORM_4PACK16 = VK_FORMAT_B12X4G12X4R12X4G12X4_422_UNORM_4PACK16;
    exports2.VK_FORMAT_B4G4R4A4_UNORM_PACK16 = VK_FORMAT_B4G4R4A4_UNORM_PACK16;
    exports2.VK_FORMAT_B5G5R5A1_UNORM_PACK16 = VK_FORMAT_B5G5R5A1_UNORM_PACK16;
    exports2.VK_FORMAT_B5G6R5_UNORM_PACK16 = VK_FORMAT_B5G6R5_UNORM_PACK16;
    exports2.VK_FORMAT_B8G8R8A8_SINT = VK_FORMAT_B8G8R8A8_SINT;
    exports2.VK_FORMAT_B8G8R8A8_SNORM = VK_FORMAT_B8G8R8A8_SNORM;
    exports2.VK_FORMAT_B8G8R8A8_SRGB = VK_FORMAT_B8G8R8A8_SRGB;
    exports2.VK_FORMAT_B8G8R8A8_UINT = VK_FORMAT_B8G8R8A8_UINT;
    exports2.VK_FORMAT_B8G8R8A8_UNORM = VK_FORMAT_B8G8R8A8_UNORM;
    exports2.VK_FORMAT_B8G8R8_SINT = VK_FORMAT_B8G8R8_SINT;
    exports2.VK_FORMAT_B8G8R8_SNORM = VK_FORMAT_B8G8R8_SNORM;
    exports2.VK_FORMAT_B8G8R8_SRGB = VK_FORMAT_B8G8R8_SRGB;
    exports2.VK_FORMAT_B8G8R8_UINT = VK_FORMAT_B8G8R8_UINT;
    exports2.VK_FORMAT_B8G8R8_UNORM = VK_FORMAT_B8G8R8_UNORM;
    exports2.VK_FORMAT_BC1_RGBA_SRGB_BLOCK = VK_FORMAT_BC1_RGBA_SRGB_BLOCK;
    exports2.VK_FORMAT_BC1_RGBA_UNORM_BLOCK = VK_FORMAT_BC1_RGBA_UNORM_BLOCK;
    exports2.VK_FORMAT_BC1_RGB_SRGB_BLOCK = VK_FORMAT_BC1_RGB_SRGB_BLOCK;
    exports2.VK_FORMAT_BC1_RGB_UNORM_BLOCK = VK_FORMAT_BC1_RGB_UNORM_BLOCK;
    exports2.VK_FORMAT_BC2_SRGB_BLOCK = VK_FORMAT_BC2_SRGB_BLOCK;
    exports2.VK_FORMAT_BC2_UNORM_BLOCK = VK_FORMAT_BC2_UNORM_BLOCK;
    exports2.VK_FORMAT_BC3_SRGB_BLOCK = VK_FORMAT_BC3_SRGB_BLOCK;
    exports2.VK_FORMAT_BC3_UNORM_BLOCK = VK_FORMAT_BC3_UNORM_BLOCK;
    exports2.VK_FORMAT_BC4_SNORM_BLOCK = VK_FORMAT_BC4_SNORM_BLOCK;
    exports2.VK_FORMAT_BC4_UNORM_BLOCK = VK_FORMAT_BC4_UNORM_BLOCK;
    exports2.VK_FORMAT_BC5_SNORM_BLOCK = VK_FORMAT_BC5_SNORM_BLOCK;
    exports2.VK_FORMAT_BC5_UNORM_BLOCK = VK_FORMAT_BC5_UNORM_BLOCK;
    exports2.VK_FORMAT_BC6H_SFLOAT_BLOCK = VK_FORMAT_BC6H_SFLOAT_BLOCK;
    exports2.VK_FORMAT_BC6H_UFLOAT_BLOCK = VK_FORMAT_BC6H_UFLOAT_BLOCK;
    exports2.VK_FORMAT_BC7_SRGB_BLOCK = VK_FORMAT_BC7_SRGB_BLOCK;
    exports2.VK_FORMAT_BC7_UNORM_BLOCK = VK_FORMAT_BC7_UNORM_BLOCK;
    exports2.VK_FORMAT_D16_UNORM = VK_FORMAT_D16_UNORM;
    exports2.VK_FORMAT_D16_UNORM_S8_UINT = VK_FORMAT_D16_UNORM_S8_UINT;
    exports2.VK_FORMAT_D24_UNORM_S8_UINT = VK_FORMAT_D24_UNORM_S8_UINT;
    exports2.VK_FORMAT_D32_SFLOAT = VK_FORMAT_D32_SFLOAT;
    exports2.VK_FORMAT_D32_SFLOAT_S8_UINT = VK_FORMAT_D32_SFLOAT_S8_UINT;
    exports2.VK_FORMAT_E5B9G9R9_UFLOAT_PACK32 = VK_FORMAT_E5B9G9R9_UFLOAT_PACK32;
    exports2.VK_FORMAT_EAC_R11G11_SNORM_BLOCK = VK_FORMAT_EAC_R11G11_SNORM_BLOCK;
    exports2.VK_FORMAT_EAC_R11G11_UNORM_BLOCK = VK_FORMAT_EAC_R11G11_UNORM_BLOCK;
    exports2.VK_FORMAT_EAC_R11_SNORM_BLOCK = VK_FORMAT_EAC_R11_SNORM_BLOCK;
    exports2.VK_FORMAT_EAC_R11_UNORM_BLOCK = VK_FORMAT_EAC_R11_UNORM_BLOCK;
    exports2.VK_FORMAT_ETC2_R8G8B8A1_SRGB_BLOCK = VK_FORMAT_ETC2_R8G8B8A1_SRGB_BLOCK;
    exports2.VK_FORMAT_ETC2_R8G8B8A1_UNORM_BLOCK = VK_FORMAT_ETC2_R8G8B8A1_UNORM_BLOCK;
    exports2.VK_FORMAT_ETC2_R8G8B8A8_SRGB_BLOCK = VK_FORMAT_ETC2_R8G8B8A8_SRGB_BLOCK;
    exports2.VK_FORMAT_ETC2_R8G8B8A8_UNORM_BLOCK = VK_FORMAT_ETC2_R8G8B8A8_UNORM_BLOCK;
    exports2.VK_FORMAT_ETC2_R8G8B8_SRGB_BLOCK = VK_FORMAT_ETC2_R8G8B8_SRGB_BLOCK;
    exports2.VK_FORMAT_ETC2_R8G8B8_UNORM_BLOCK = VK_FORMAT_ETC2_R8G8B8_UNORM_BLOCK;
    exports2.VK_FORMAT_G10X6B10X6G10X6R10X6_422_UNORM_4PACK16 = VK_FORMAT_G10X6B10X6G10X6R10X6_422_UNORM_4PACK16;
    exports2.VK_FORMAT_G12X4B12X4G12X4R12X4_422_UNORM_4PACK16 = VK_FORMAT_G12X4B12X4G12X4R12X4_422_UNORM_4PACK16;
    exports2.VK_FORMAT_PVRTC1_2BPP_SRGB_BLOCK_IMG = VK_FORMAT_PVRTC1_2BPP_SRGB_BLOCK_IMG;
    exports2.VK_FORMAT_PVRTC1_2BPP_UNORM_BLOCK_IMG = VK_FORMAT_PVRTC1_2BPP_UNORM_BLOCK_IMG;
    exports2.VK_FORMAT_PVRTC1_4BPP_SRGB_BLOCK_IMG = VK_FORMAT_PVRTC1_4BPP_SRGB_BLOCK_IMG;
    exports2.VK_FORMAT_PVRTC1_4BPP_UNORM_BLOCK_IMG = VK_FORMAT_PVRTC1_4BPP_UNORM_BLOCK_IMG;
    exports2.VK_FORMAT_PVRTC2_2BPP_SRGB_BLOCK_IMG = VK_FORMAT_PVRTC2_2BPP_SRGB_BLOCK_IMG;
    exports2.VK_FORMAT_PVRTC2_2BPP_UNORM_BLOCK_IMG = VK_FORMAT_PVRTC2_2BPP_UNORM_BLOCK_IMG;
    exports2.VK_FORMAT_PVRTC2_4BPP_SRGB_BLOCK_IMG = VK_FORMAT_PVRTC2_4BPP_SRGB_BLOCK_IMG;
    exports2.VK_FORMAT_PVRTC2_4BPP_UNORM_BLOCK_IMG = VK_FORMAT_PVRTC2_4BPP_UNORM_BLOCK_IMG;
    exports2.VK_FORMAT_R10X6G10X6B10X6A10X6_UNORM_4PACK16 = VK_FORMAT_R10X6G10X6B10X6A10X6_UNORM_4PACK16;
    exports2.VK_FORMAT_R10X6G10X6_UNORM_2PACK16 = VK_FORMAT_R10X6G10X6_UNORM_2PACK16;
    exports2.VK_FORMAT_R10X6_UNORM_PACK16 = VK_FORMAT_R10X6_UNORM_PACK16;
    exports2.VK_FORMAT_R12X4G12X4B12X4A12X4_UNORM_4PACK16 = VK_FORMAT_R12X4G12X4B12X4A12X4_UNORM_4PACK16;
    exports2.VK_FORMAT_R12X4G12X4_UNORM_2PACK16 = VK_FORMAT_R12X4G12X4_UNORM_2PACK16;
    exports2.VK_FORMAT_R12X4_UNORM_PACK16 = VK_FORMAT_R12X4_UNORM_PACK16;
    exports2.VK_FORMAT_R16G16B16A16_SFLOAT = VK_FORMAT_R16G16B16A16_SFLOAT;
    exports2.VK_FORMAT_R16G16B16A16_SINT = VK_FORMAT_R16G16B16A16_SINT;
    exports2.VK_FORMAT_R16G16B16A16_SNORM = VK_FORMAT_R16G16B16A16_SNORM;
    exports2.VK_FORMAT_R16G16B16A16_UINT = VK_FORMAT_R16G16B16A16_UINT;
    exports2.VK_FORMAT_R16G16B16A16_UNORM = VK_FORMAT_R16G16B16A16_UNORM;
    exports2.VK_FORMAT_R16G16B16_SFLOAT = VK_FORMAT_R16G16B16_SFLOAT;
    exports2.VK_FORMAT_R16G16B16_SINT = VK_FORMAT_R16G16B16_SINT;
    exports2.VK_FORMAT_R16G16B16_SNORM = VK_FORMAT_R16G16B16_SNORM;
    exports2.VK_FORMAT_R16G16B16_UINT = VK_FORMAT_R16G16B16_UINT;
    exports2.VK_FORMAT_R16G16B16_UNORM = VK_FORMAT_R16G16B16_UNORM;
    exports2.VK_FORMAT_R16G16_SFLOAT = VK_FORMAT_R16G16_SFLOAT;
    exports2.VK_FORMAT_R16G16_SINT = VK_FORMAT_R16G16_SINT;
    exports2.VK_FORMAT_R16G16_SNORM = VK_FORMAT_R16G16_SNORM;
    exports2.VK_FORMAT_R16G16_UINT = VK_FORMAT_R16G16_UINT;
    exports2.VK_FORMAT_R16G16_UNORM = VK_FORMAT_R16G16_UNORM;
    exports2.VK_FORMAT_R16_SFLOAT = VK_FORMAT_R16_SFLOAT;
    exports2.VK_FORMAT_R16_SINT = VK_FORMAT_R16_SINT;
    exports2.VK_FORMAT_R16_SNORM = VK_FORMAT_R16_SNORM;
    exports2.VK_FORMAT_R16_UINT = VK_FORMAT_R16_UINT;
    exports2.VK_FORMAT_R16_UNORM = VK_FORMAT_R16_UNORM;
    exports2.VK_FORMAT_R32G32B32A32_SFLOAT = VK_FORMAT_R32G32B32A32_SFLOAT;
    exports2.VK_FORMAT_R32G32B32A32_SINT = VK_FORMAT_R32G32B32A32_SINT;
    exports2.VK_FORMAT_R32G32B32A32_UINT = VK_FORMAT_R32G32B32A32_UINT;
    exports2.VK_FORMAT_R32G32B32_SFLOAT = VK_FORMAT_R32G32B32_SFLOAT;
    exports2.VK_FORMAT_R32G32B32_SINT = VK_FORMAT_R32G32B32_SINT;
    exports2.VK_FORMAT_R32G32B32_UINT = VK_FORMAT_R32G32B32_UINT;
    exports2.VK_FORMAT_R32G32_SFLOAT = VK_FORMAT_R32G32_SFLOAT;
    exports2.VK_FORMAT_R32G32_SINT = VK_FORMAT_R32G32_SINT;
    exports2.VK_FORMAT_R32G32_UINT = VK_FORMAT_R32G32_UINT;
    exports2.VK_FORMAT_R32_SFLOAT = VK_FORMAT_R32_SFLOAT;
    exports2.VK_FORMAT_R32_SINT = VK_FORMAT_R32_SINT;
    exports2.VK_FORMAT_R32_UINT = VK_FORMAT_R32_UINT;
    exports2.VK_FORMAT_R4G4B4A4_UNORM_PACK16 = VK_FORMAT_R4G4B4A4_UNORM_PACK16;
    exports2.VK_FORMAT_R4G4_UNORM_PACK8 = VK_FORMAT_R4G4_UNORM_PACK8;
    exports2.VK_FORMAT_R5G5B5A1_UNORM_PACK16 = VK_FORMAT_R5G5B5A1_UNORM_PACK16;
    exports2.VK_FORMAT_R5G6B5_UNORM_PACK16 = VK_FORMAT_R5G6B5_UNORM_PACK16;
    exports2.VK_FORMAT_R64G64B64A64_SFLOAT = VK_FORMAT_R64G64B64A64_SFLOAT;
    exports2.VK_FORMAT_R64G64B64A64_SINT = VK_FORMAT_R64G64B64A64_SINT;
    exports2.VK_FORMAT_R64G64B64A64_UINT = VK_FORMAT_R64G64B64A64_UINT;
    exports2.VK_FORMAT_R64G64B64_SFLOAT = VK_FORMAT_R64G64B64_SFLOAT;
    exports2.VK_FORMAT_R64G64B64_SINT = VK_FORMAT_R64G64B64_SINT;
    exports2.VK_FORMAT_R64G64B64_UINT = VK_FORMAT_R64G64B64_UINT;
    exports2.VK_FORMAT_R64G64_SFLOAT = VK_FORMAT_R64G64_SFLOAT;
    exports2.VK_FORMAT_R64G64_SINT = VK_FORMAT_R64G64_SINT;
    exports2.VK_FORMAT_R64G64_UINT = VK_FORMAT_R64G64_UINT;
    exports2.VK_FORMAT_R64_SFLOAT = VK_FORMAT_R64_SFLOAT;
    exports2.VK_FORMAT_R64_SINT = VK_FORMAT_R64_SINT;
    exports2.VK_FORMAT_R64_UINT = VK_FORMAT_R64_UINT;
    exports2.VK_FORMAT_R8G8B8A8_SINT = VK_FORMAT_R8G8B8A8_SINT;
    exports2.VK_FORMAT_R8G8B8A8_SNORM = VK_FORMAT_R8G8B8A8_SNORM;
    exports2.VK_FORMAT_R8G8B8A8_SRGB = VK_FORMAT_R8G8B8A8_SRGB;
    exports2.VK_FORMAT_R8G8B8A8_UINT = VK_FORMAT_R8G8B8A8_UINT;
    exports2.VK_FORMAT_R8G8B8A8_UNORM = VK_FORMAT_R8G8B8A8_UNORM;
    exports2.VK_FORMAT_R8G8B8_SINT = VK_FORMAT_R8G8B8_SINT;
    exports2.VK_FORMAT_R8G8B8_SNORM = VK_FORMAT_R8G8B8_SNORM;
    exports2.VK_FORMAT_R8G8B8_SRGB = VK_FORMAT_R8G8B8_SRGB;
    exports2.VK_FORMAT_R8G8B8_UINT = VK_FORMAT_R8G8B8_UINT;
    exports2.VK_FORMAT_R8G8B8_UNORM = VK_FORMAT_R8G8B8_UNORM;
    exports2.VK_FORMAT_R8G8_SINT = VK_FORMAT_R8G8_SINT;
    exports2.VK_FORMAT_R8G8_SNORM = VK_FORMAT_R8G8_SNORM;
    exports2.VK_FORMAT_R8G8_SRGB = VK_FORMAT_R8G8_SRGB;
    exports2.VK_FORMAT_R8G8_UINT = VK_FORMAT_R8G8_UINT;
    exports2.VK_FORMAT_R8G8_UNORM = VK_FORMAT_R8G8_UNORM;
    exports2.VK_FORMAT_R8_SINT = VK_FORMAT_R8_SINT;
    exports2.VK_FORMAT_R8_SNORM = VK_FORMAT_R8_SNORM;
    exports2.VK_FORMAT_R8_SRGB = VK_FORMAT_R8_SRGB;
    exports2.VK_FORMAT_R8_UINT = VK_FORMAT_R8_UINT;
    exports2.VK_FORMAT_R8_UNORM = VK_FORMAT_R8_UNORM;
    exports2.VK_FORMAT_S8_UINT = VK_FORMAT_S8_UINT;
    exports2.VK_FORMAT_UNDEFINED = VK_FORMAT_UNDEFINED;
    exports2.VK_FORMAT_X8_D24_UNORM_PACK32 = VK_FORMAT_X8_D24_UNORM_PACK32;
    exports2.createDefaultContainer = createDefaultContainer;
    exports2.read = read;
    exports2.write = write;
  }
});

// node_modules/@gltf-transform/extensions/dist/index.cjs
var require_dist2 = __commonJS({
  "node_modules/@gltf-transform/extensions/dist/index.cjs"(exports2) {
    Object.defineProperty(exports2, Symbol.toStringTag, { value: "Module" });
    var _gltf_transform_core = require_dist();
    var ktx_parse = require_ktx_parse();
    var EXT_MESH_GPU_INSTANCING = "EXT_mesh_gpu_instancing";
    var EXT_MESH_FEATURES = "EXT_mesh_features";
    var EXT_MESHOPT_COMPRESSION = "EXT_meshopt_compression";
    var EXT_STRUCTURAL_METADATA = "EXT_structural_metadata";
    var EXT_TEXTURE_WEBP = "EXT_texture_webp";
    var EXT_TEXTURE_AVIF = "EXT_texture_avif";
    var KHR_ACCESSOR_FLOAT16 = "KHR_accessor_float16";
    var KHR_ACCESSOR_FLOAT64 = "KHR_accessor_float64";
    var KHR_DRACO_MESH_COMPRESSION = "KHR_draco_mesh_compression";
    var KHR_LIGHTS_PUNCTUAL = "KHR_lights_punctual";
    var KHR_MATERIALS_ANISOTROPY = "KHR_materials_anisotropy";
    var KHR_MATERIALS_CLEARCOAT = "KHR_materials_clearcoat";
    var KHR_MATERIALS_DIFFUSE_TRANSMISSION = "KHR_materials_diffuse_transmission";
    var KHR_MATERIALS_DISPERSION = "KHR_materials_dispersion";
    var KHR_MATERIALS_EMISSIVE_STRENGTH = "KHR_materials_emissive_strength";
    var KHR_MATERIALS_IOR = "KHR_materials_ior";
    var KHR_MATERIALS_IRIDESCENCE = "KHR_materials_iridescence";
    var KHR_MATERIALS_PBR_SPECULAR_GLOSSINESS = "KHR_materials_pbrSpecularGlossiness";
    var KHR_MATERIALS_SHEEN = "KHR_materials_sheen";
    var KHR_MATERIALS_SPECULAR = "KHR_materials_specular";
    var KHR_MATERIALS_TRANSMISSION = "KHR_materials_transmission";
    var KHR_MATERIALS_UNLIT = "KHR_materials_unlit";
    var KHR_MATERIALS_VOLUME = "KHR_materials_volume";
    var KHR_MATERIALS_VARIANTS = "KHR_materials_variants";
    var KHR_MESH_PRIMITIVE_RESTART = "KHR_mesh_primitive_restart";
    var KHR_MESH_QUANTIZATION = "KHR_mesh_quantization";
    var KHR_NODE_VISIBILITY = "KHR_node_visibility";
    var KHR_TEXTURE_BASISU = "KHR_texture_basisu";
    var KHR_TEXTURE_TRANSFORM = "KHR_texture_transform";
    var KHR_XMP_JSON_LD = "KHR_xmp_json_ld";
    var FeatureID = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = EXT_MESH_FEATURES;
      init() {
        this.extensionName = EXT_MESH_FEATURES;
        this.propertyType = "FeatureID";
        this.parentTypes = ["Features"];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          nullFeatureId: null,
          label: "",
          attribute: null,
          texture: null,
          propertyTable: null
        });
      }
      getFeatureCount() {
        return this.get("featureCount");
      }
      setFeatureCount(featureCount) {
        return this.set("featureCount", featureCount);
      }
      getNullFeatureID() {
        return this.get("nullFeatureId");
      }
      setNullFeatureID(nullFeatureId) {
        return this.set("nullFeatureId", nullFeatureId);
      }
      getLabel() {
        return this.get("label");
      }
      setLabel(label) {
        return this.set("label", label);
      }
      getAttribute() {
        return this.get("attribute");
      }
      setAttribute(attribute) {
        return this.set("attribute", attribute);
      }
      getTexture() {
        return this.getRef("texture");
      }
      setTexture(texture) {
        return this.setRef("texture", texture);
      }
      getPropertyTable() {
        return this.getRef("propertyTable");
      }
      setPropertyTable(propertyTable) {
        return this.setRef("propertyTable", propertyTable);
      }
    };
    var FeatureIDTexture = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = EXT_MESH_FEATURES;
      init() {
        this.extensionName = EXT_MESH_FEATURES;
        this.propertyType = "FeatureIDTexture";
        this.parentTypes = ["FeatureID"];
      }
      getDefaults() {
        const defaultTextureInfo = new _gltf_transform_core.TextureInfo(this.graph, "textureInfo");
        defaultTextureInfo.setMinFilter(_gltf_transform_core.TextureInfo.MagFilter.NEAREST);
        defaultTextureInfo.setMagFilter(_gltf_transform_core.TextureInfo.MagFilter.NEAREST);
        return Object.assign(super.getDefaults(), {
          channels: [0],
          texture: null,
          textureInfo: defaultTextureInfo
        });
      }
      getChannels() {
        return this.get("channels");
      }
      setChannels(channels) {
        return this.set("channels", channels);
      }
      getTexture() {
        return this.getRef("texture");
      }
      setTexture(texture) {
        return this.setRef("texture", texture);
      }
      getTextureInfo() {
        return this.getRef("texture") ? this.getRef("textureInfo") : null;
      }
    };
    var Features = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = EXT_MESH_FEATURES;
      init() {
        this.extensionName = EXT_MESH_FEATURES;
        this.propertyType = "Features";
        this.parentTypes = [_gltf_transform_core.PropertyType.PRIMITIVE];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), { featureIds: new _gltf_transform_core.RefSet([]) });
      }
      listFeatureIDs() {
        return this.listRefs("featureIds");
      }
      addFeatureID(featureId) {
        return this.addRef("featureIds", featureId);
      }
      removeFeatureID(featureId) {
        return this.removeRef("featureIds", featureId);
      }
    };
    var NAME$2 = EXT_MESH_FEATURES;
    var EXTMeshFeatures = class extends _gltf_transform_core.Extension {
      extensionName = EXT_MESH_FEATURES;
      static EXTENSION_NAME = EXT_MESH_FEATURES;
      createFeatures() {
        return new Features(this.document.getGraph());
      }
      createFeatureID() {
        return new FeatureID(this.document.getGraph());
      }
      createFeatureIDTexture() {
        return new FeatureIDTexture(this.document.getGraph());
      }
      read(context) {
        (context.jsonDoc.json.meshes || []).forEach((meshDef, meshIndex) => {
          (meshDef.primitives || []).forEach((primDef, primIndex) => {
            this._readPrimitive(context, meshIndex, primDef, primIndex);
          });
        });
        return this;
      }
      /** @hidden */
      _readPrimitive(context, meshIndex, primDef, primIndex) {
        if (!primDef.extensions || !primDef.extensions[NAME$2]) return;
        const features = this.createFeatures();
        const meshFeaturesDef = primDef.extensions[NAME$2];
        for (const featureIDDef of meshFeaturesDef.featureIds) {
          const featureID = _readFeatureID(this.document, this, context, featureIDDef);
          features.addFeatureID(featureID);
        }
        context.meshes[meshIndex].listPrimitives()[primIndex].setExtension(NAME$2, features);
      }
      write(context) {
        const meshDefs = context.jsonDoc.json.meshes;
        if (!meshDefs) return this;
        for (const mesh of this.document.getRoot().listMeshes()) {
          const meshDef = meshDefs[context.meshIndexMap.get(mesh)];
          mesh.listPrimitives().forEach((prim, primIndex) => {
            const primDef = meshDef.primitives[primIndex];
            this._writePrimitive(context, prim, primDef);
          });
        }
        return this;
      }
      /** @hidden */
      _writePrimitive(context, prim, primDef) {
        const meshFeatures = prim.getExtension(NAME$2);
        if (!meshFeatures) return;
        const meshFeaturesDef = { featureIds: [] };
        meshFeatures.listFeatureIDs().forEach((featureID) => {
          meshFeaturesDef.featureIds.push(_writeFeatureIDDef(this.document, context, featureID));
        });
        primDef.extensions = primDef.extensions || {};
        primDef.extensions[NAME$2] = meshFeaturesDef;
      }
    };
    function _readFeatureID(document2, ext, context, featureIDDef) {
      const featureID = ext.createFeatureID().setFeatureCount(featureIDDef.featureCount);
      if (featureIDDef.nullFeatureId !== void 0) featureID.setNullFeatureID(featureIDDef.nullFeatureId);
      if (featureIDDef.label !== void 0) featureID.setLabel(featureIDDef.label);
      if (featureIDDef.attribute !== void 0) featureID.setAttribute(featureIDDef.attribute);
      const featureIDTextureDef = featureIDDef.texture;
      if (featureIDTextureDef !== void 0) {
        const featureIDTexture = _readFeatureIDTexture(ext, context, featureIDTextureDef);
        featureID.setTexture(featureIDTexture);
      }
      if (featureIDDef.propertyTable !== void 0) {
        const propertyTables = document2.getRoot().getExtension(EXT_STRUCTURAL_METADATA).listPropertyTables();
        featureID.setPropertyTable(propertyTables[featureIDDef.propertyTable]);
      }
      return featureID;
    }
    function _readFeatureIDTexture(ext, context, featureIDTextureDef) {
      const featureIDTexture = ext.createFeatureIDTexture();
      const { json } = context.jsonDoc;
      if (featureIDTextureDef.channels) featureIDTexture.setChannels(featureIDTextureDef.channels);
      if (featureIDTextureDef.index !== void 0) {
        const textureIndex = json.textures[featureIDTextureDef.index].source;
        featureIDTexture.setTexture(context.textures[textureIndex]);
        context.setTextureInfo(featureIDTexture.getTextureInfo(), featureIDTextureDef);
      }
      return featureIDTexture;
    }
    function _writeFeatureIDDef(document2, context, featureID) {
      const root = document2.getRoot();
      const featureIDDef = { featureCount: featureID.getFeatureCount() };
      if (featureID.getNullFeatureID() != null) featureIDDef.nullFeatureId = featureID.getNullFeatureID();
      if (featureID.getLabel()) featureIDDef.label = featureID.getLabel();
      if (featureID.getAttribute() != null) featureIDDef.attribute = featureID.getAttribute();
      if (featureID.getTexture()) {
        const featureIDTexture = featureID.getTexture();
        const texture = featureIDTexture.getTexture();
        const textureInfo = featureIDTexture.getTextureInfo();
        featureIDDef.texture = context.createTextureInfoDef(texture, textureInfo);
        const channels = featureIDTexture.getChannels();
        if (!_gltf_transform_core.MathUtils.eq(channels, [0])) featureIDDef.texture.channels = channels;
      }
      if (featureID.getPropertyTable()) {
        const structuralMetadata = root.getExtension(EXT_STRUCTURAL_METADATA);
        const propertyTable = featureID.getPropertyTable();
        featureIDDef.propertyTable = structuralMetadata.listPropertyTables().indexOf(propertyTable);
      }
      return featureIDDef;
    }
    var INSTANCE_ATTRIBUTE = "INSTANCE_ATTRIBUTE";
    var InstancedMesh = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = EXT_MESH_GPU_INSTANCING;
      init() {
        this.extensionName = EXT_MESH_GPU_INSTANCING;
        this.propertyType = "InstancedMesh";
        this.parentTypes = [_gltf_transform_core.PropertyType.NODE];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), { attributes: new _gltf_transform_core.RefMap() });
      }
      /** Returns an instance attribute as an {@link Accessor}. */
      getAttribute(semantic) {
        return this.getRefMap("attributes", semantic);
      }
      /**
      * Sets an instance attribute to an {@link Accessor}. All attributes must have the same
      * instance count.
      */
      setAttribute(semantic, accessor) {
        return this.setRefMap("attributes", semantic, accessor, { usage: INSTANCE_ATTRIBUTE });
      }
      /**
      * Lists all instance attributes {@link Accessor}s associated with the InstancedMesh. Order
      * will be consistent with the order returned by {@link .listSemantics}().
      */
      listAttributes() {
        return this.listRefMapValues("attributes");
      }
      /**
      * Lists all instance attribute semantics associated with the primitive. Order will be
      * consistent with the order returned by {@link .listAttributes}().
      */
      listSemantics() {
        return this.listRefMapKeys("attributes");
      }
    };
    var EXTMeshGPUInstancing = class extends _gltf_transform_core.Extension {
      static EXTENSION_NAME = EXT_MESH_GPU_INSTANCING;
      extensionName = EXT_MESH_GPU_INSTANCING;
      /** @hidden */
      prewriteTypes = [_gltf_transform_core.PropertyType.ACCESSOR];
      /** Creates a new InstancedMesh property for use on a {@link Node}. */
      createInstancedMesh() {
        return new InstancedMesh(this.document.getGraph());
      }
      /** @hidden */
      read(context) {
        (context.jsonDoc.json.nodes || []).forEach((nodeDef, nodeIndex) => {
          if (!nodeDef.extensions || !nodeDef.extensions["EXT_mesh_gpu_instancing"]) return;
          const instancedMeshDef = nodeDef.extensions[EXT_MESH_GPU_INSTANCING];
          const instancedMesh = this.createInstancedMesh();
          for (const semantic in instancedMeshDef.attributes) instancedMesh.setAttribute(semantic, context.accessors[instancedMeshDef.attributes[semantic]]);
          context.nodes[nodeIndex].setExtension(EXT_MESH_GPU_INSTANCING, instancedMesh);
        });
        return this;
      }
      /** @hidden */
      prewrite(context) {
        context.accessorUsageGroupedByParent.add(INSTANCE_ATTRIBUTE);
        for (const prop of this.properties) for (const attribute of prop.listAttributes()) context.addAccessorToUsageGroup(attribute, INSTANCE_ATTRIBUTE);
        return this;
      }
      /** @hidden */
      write(context) {
        const jsonDoc = context.jsonDoc;
        this.document.getRoot().listNodes().forEach((node) => {
          const instancedMesh = node.getExtension(EXT_MESH_GPU_INSTANCING);
          if (instancedMesh) {
            const nodeIndex = context.nodeIndexMap.get(node);
            const nodeDef = jsonDoc.json.nodes[nodeIndex];
            const instancedMeshDef = { attributes: {} };
            instancedMesh.listSemantics().forEach((semantic) => {
              const attribute = instancedMesh.getAttribute(semantic);
              instancedMeshDef.attributes[semantic] = context.accessorIndexMap.get(attribute);
            });
            nodeDef.extensions = nodeDef.extensions || {};
            nodeDef.extensions[EXT_MESH_GPU_INSTANCING] = instancedMeshDef;
          }
        });
        return this;
      }
    };
    var EncoderMethod$1 = /* @__PURE__ */ (function(EncoderMethod2) {
      EncoderMethod2["QUANTIZE"] = "quantize";
      EncoderMethod2["FILTER"] = "filter";
      return EncoderMethod2;
    })({});
    function isFallbackBuffer(bufferDef) {
      if (!bufferDef.extensions || !bufferDef.extensions["EXT_meshopt_compression"]) return false;
      return !!bufferDef.extensions[EXT_MESHOPT_COMPRESSION].fallback;
    }
    var { BYTE, SHORT, FLOAT } = _gltf_transform_core.Accessor.ComponentType;
    var { encodeNormalizedInt, decodeNormalizedInt } = _gltf_transform_core.MathUtils;
    function prepareAccessor(accessor, encoder, mode, filterOptions) {
      const { filter, bits } = filterOptions;
      const result = {
        array: accessor.getArray(),
        byteStride: accessor.getElementSize() * accessor.getComponentSize(),
        componentType: accessor.getComponentType(),
        normalized: accessor.getNormalized()
      };
      if (mode !== "ATTRIBUTES") return result;
      if (filter !== "NONE") {
        let array = accessor.getNormalized() ? decodeNormalizedIntArray(accessor) : new Float32Array(result.array);
        switch (filter) {
          case "EXPONENTIAL":
            result.byteStride = accessor.getElementSize() * 4;
            result.componentType = FLOAT;
            result.normalized = false;
            result.array = encoder.encodeFilterExp(array, accessor.getCount(), result.byteStride, bits);
            break;
          case "OCTAHEDRAL":
            result.byteStride = bits > 8 ? 8 : 4;
            result.componentType = bits > 8 ? SHORT : BYTE;
            result.normalized = true;
            array = accessor.getElementSize() === 3 ? padNormals(array) : array;
            result.array = encoder.encodeFilterOct(array, accessor.getCount(), result.byteStride, bits);
            break;
          case "QUATERNION":
            result.byteStride = 8;
            result.componentType = SHORT;
            result.normalized = true;
            result.array = encoder.encodeFilterQuat(array, accessor.getCount(), result.byteStride, bits);
            break;
          default:
            throw new Error("Invalid filter.");
        }
        result.min = accessor.getMin([]);
        result.max = accessor.getMax([]);
        if (accessor.getNormalized()) {
          result.min = result.min.map((v) => decodeNormalizedInt(v, accessor.getComponentType()));
          result.max = result.max.map((v) => decodeNormalizedInt(v, accessor.getComponentType()));
        }
        if (result.normalized) {
          result.min = result.min.map((v) => encodeNormalizedInt(v, result.componentType));
          result.max = result.max.map((v) => encodeNormalizedInt(v, result.componentType));
        }
      } else if (result.byteStride % 4) {
        result.array = padArrayElements(result.array, accessor.getElementSize());
        result.byteStride = result.array.byteLength / accessor.getCount();
      }
      return result;
    }
    function decodeNormalizedIntArray(attribute) {
      const componentType = attribute.getComponentType();
      const srcArray = attribute.getArray();
      const dstArray = new Float32Array(srcArray.length);
      for (let i = 0; i < srcArray.length; i++) dstArray[i] = decodeNormalizedInt(srcArray[i], componentType);
      return dstArray;
    }
    function padArrayElements(srcArray, elementSize) {
      const elementStride = _gltf_transform_core.BufferUtils.padNumber(srcArray.BYTES_PER_ELEMENT * elementSize) / srcArray.BYTES_PER_ELEMENT;
      const elementCount = srcArray.length / elementSize;
      const dstArray = new srcArray.constructor(elementCount * elementStride);
      for (let i = 0; i * elementSize < srcArray.length; i++) for (let j = 0; j < elementSize; j++) dstArray[i * elementStride + j] = srcArray[i * elementSize + j];
      return dstArray;
    }
    function padNormals(srcArray) {
      const dstArray = new Float32Array(srcArray.length * 4 / 3);
      for (let i = 0, il = srcArray.length / 3; i < il; i++) {
        dstArray[i * 4] = srcArray[i * 3];
        dstArray[i * 4 + 1] = srcArray[i * 3 + 1];
        dstArray[i * 4 + 2] = srcArray[i * 3 + 2];
      }
      return dstArray;
    }
    function getMeshoptMode(accessor, usage) {
      if (usage === _gltf_transform_core.WriterContext.BufferViewUsage.ELEMENT_ARRAY_BUFFER) return accessor.listParents().some((parent) => {
        return parent instanceof _gltf_transform_core.Primitive && parent.getMode() === _gltf_transform_core.Primitive.Mode.TRIANGLES;
      }) ? "TRIANGLES" : "INDICES";
      return "ATTRIBUTES";
    }
    function getMeshoptFilter(accessor, doc) {
      const refs = doc.getGraph().listParentEdges(accessor).filter((edge) => !(edge.getParent() instanceof _gltf_transform_core.Root));
      for (const ref of refs) {
        const refName = ref.getName();
        const refKey = ref.getAttributes().key || "";
        const isDelta = ref.getParent().propertyType === _gltf_transform_core.PropertyType.PRIMITIVE_TARGET;
        if (refName === "indices") return { filter: "NONE" };
        if (refName === "attributes") {
          if (refKey === "POSITION") return { filter: "NONE" };
          if (refKey === "TEXCOORD_0") return { filter: "NONE" };
          if (refKey.startsWith("JOINTS_")) return { filter: "NONE" };
          if (refKey.startsWith("WEIGHTS_")) return { filter: "NONE" };
          if (refKey === "NORMAL" || refKey === "TANGENT") return isDelta ? { filter: "NONE" } : {
            filter: "OCTAHEDRAL",
            bits: 8
          };
        }
        if (refName === "output") {
          const targetPath = getTargetPath(accessor);
          if (targetPath === "rotation") return {
            filter: "QUATERNION",
            bits: 16
          };
          if (targetPath === "translation") return {
            filter: "EXPONENTIAL",
            bits: 12
          };
          if (targetPath === "scale") return {
            filter: "EXPONENTIAL",
            bits: 12
          };
          return { filter: "NONE" };
        }
        if (refName === "input") return { filter: "NONE" };
        if (refName === "inverseBindMatrices") return { filter: "NONE" };
      }
      return { filter: "NONE" };
    }
    function getTargetPath(accessor) {
      for (const sampler of accessor.listParents()) {
        if (!(sampler instanceof _gltf_transform_core.AnimationSampler)) continue;
        for (const channel of sampler.listParents()) {
          if (!(channel instanceof _gltf_transform_core.AnimationChannel)) continue;
          return channel.getTargetPath();
        }
      }
      return null;
    }
    var DEFAULT_ENCODER_OPTIONS$1 = { method: "quantize" };
    var EXTMeshoptCompression = class extends _gltf_transform_core.Extension {
      extensionName = EXT_MESHOPT_COMPRESSION;
      /** @hidden */
      prereadTypes = [_gltf_transform_core.PropertyType.BUFFER, _gltf_transform_core.PropertyType.PRIMITIVE];
      /** @hidden */
      prewriteTypes = [_gltf_transform_core.PropertyType.BUFFER, _gltf_transform_core.PropertyType.ACCESSOR];
      /** @hidden */
      readDependencies = ["meshopt.decoder"];
      /** @hidden */
      writeDependencies = ["meshopt.encoder"];
      static EXTENSION_NAME = EXT_MESHOPT_COMPRESSION;
      static EncoderMethod = EncoderMethod$1;
      _decoder = null;
      _decoderFallbackBufferMap = /* @__PURE__ */ new Map();
      _encoder = null;
      _encoderOptions = DEFAULT_ENCODER_OPTIONS$1;
      _encoderFallbackBuffer = null;
      _encoderBufferViews = {};
      _encoderBufferViewData = {};
      _encoderBufferViewAccessors = {};
      /** @hidden */
      install(key, dependency) {
        if (key === "meshopt.decoder") this._decoder = dependency;
        if (key === "meshopt.encoder") this._encoder = dependency;
        return this;
      }
      /**
      * Configures Meshopt options for quality/compression tuning. The two methods rely on different
      * pre-processing before compression, and should be compared on the basis of (a) quality/loss
      * and (b) final asset size after _also_ applying a lossless compression such as gzip or brotli.
      *
      * - QUANTIZE: Default. Pre-process with {@link quantize quantize()} (lossy to specified
      * 	precision) before applying lossless Meshopt compression. Offers a considerable compression
      * 	ratio with or without further supercompression. Equivalent to `gltfpack -c`.
      * - FILTER: Pre-process with lossy filters to improve compression, before applying lossless
      *	Meshopt compression. While output may initially be larger than with the QUANTIZE method,
      *	this method will benefit more from supercompression (e.g. gzip or brotli). Equivalent to
      * 	`gltfpack -cc`.
      *
      * Output with the FILTER method will generally be smaller after supercompression (e.g. gzip or
      * brotli) is applied, but may be larger than QUANTIZE output without it. Decoding is very fast
      * with both methods.
      *
      * Example:
      *
      * ```ts
      * import { EXTMeshoptCompression } from '@gltf-transform/extensions';
      *
      * doc.createExtension(EXTMeshoptCompression)
      * 	.setRequired(true)
      * 	.setEncoderOptions({
      * 		method: EXTMeshoptCompression.EncoderMethod.QUANTIZE
      * 	});
      * ```
      */
      setEncoderOptions(options) {
        this._encoderOptions = {
          ...DEFAULT_ENCODER_OPTIONS$1,
          ...options
        };
        return this;
      }
      /**********************************************************************************************
      * Decoding.
      */
      /** @internal Checks preconditions, decodes buffer views, and creates decoded primitives. */
      preread(context, propertyType) {
        if (!this._decoder) {
          if (!this.isRequired()) return this;
          throw new Error(`[${EXT_MESHOPT_COMPRESSION}] Please install extension dependency, "meshopt.decoder".`);
        }
        if (!this._decoder.supported) {
          if (!this.isRequired()) return this;
          throw new Error(`[${EXT_MESHOPT_COMPRESSION}]: Missing WASM support.`);
        }
        if (propertyType === _gltf_transform_core.PropertyType.BUFFER) this._prereadBuffers(context);
        else if (propertyType === _gltf_transform_core.PropertyType.PRIMITIVE) this._prereadPrimitives(context);
        return this;
      }
      /** @internal Decode buffer views. */
      _prereadBuffers(context) {
        const jsonDoc = context.jsonDoc;
        (jsonDoc.json.bufferViews || []).forEach((viewDef, index) => {
          if (!viewDef.extensions || !viewDef.extensions["EXT_meshopt_compression"]) return;
          const meshoptDef = viewDef.extensions[EXT_MESHOPT_COMPRESSION];
          const byteOffset = meshoptDef.byteOffset || 0;
          const byteLength = meshoptDef.byteLength || 0;
          const count = meshoptDef.count;
          const stride = meshoptDef.byteStride;
          const result = new Uint8Array(count * stride);
          const bufferDef = jsonDoc.json.buffers[meshoptDef.buffer];
          const resource = bufferDef.uri ? jsonDoc.resources[bufferDef.uri] : jsonDoc.resources[_gltf_transform_core.GLB_BUFFER];
          const source = _gltf_transform_core.BufferUtils.toView(resource, byteOffset, byteLength);
          this._decoder.decodeGltfBuffer(result, count, stride, source, meshoptDef.mode, meshoptDef.filter);
          context.bufferViews[index] = result;
        });
      }
      /**
      * Mark fallback buffers and replacements.
      *
      * Note: Alignment with primitives is arbitrary; this just needs to happen
      * after Buffers have been parsed.
      * @internal
      */
      _prereadPrimitives(context) {
        const jsonDoc = context.jsonDoc;
        (jsonDoc.json.bufferViews || []).forEach((viewDef) => {
          if (!viewDef.extensions || !viewDef.extensions["EXT_meshopt_compression"]) return;
          const meshoptDef = viewDef.extensions[EXT_MESHOPT_COMPRESSION];
          const buffer = context.buffers[meshoptDef.buffer];
          const fallbackBuffer = context.buffers[viewDef.buffer];
          const fallbackBufferDef = jsonDoc.json.buffers[viewDef.buffer];
          if (isFallbackBuffer(fallbackBufferDef)) this._decoderFallbackBufferMap.set(fallbackBuffer, buffer);
        });
      }
      /** @hidden Removes Fallback buffers, if extension is required. */
      read(_context) {
        if (!this.isRequired()) return this;
        for (const [fallbackBuffer, buffer] of this._decoderFallbackBufferMap) {
          for (const parent of fallbackBuffer.listParents()) if (parent instanceof _gltf_transform_core.Accessor) parent.swap(fallbackBuffer, buffer);
          fallbackBuffer.dispose();
        }
        return this;
      }
      /**********************************************************************************************
      * Encoding.
      */
      /** @internal Claims accessors that can be compressed and writes compressed buffer views. */
      prewrite(context, propertyType) {
        if (propertyType === _gltf_transform_core.PropertyType.ACCESSOR) this._prewriteAccessors(context);
        else if (propertyType === _gltf_transform_core.PropertyType.BUFFER) this._prewriteBuffers(context);
        return this;
      }
      /** @internal Claims accessors that can be compressed. */
      _prewriteAccessors(context) {
        const json = context.jsonDoc.json;
        const encoder = this._encoder;
        const options = this._encoderOptions;
        const graph = this.document.getGraph();
        const fallbackBuffer = this.document.createBuffer();
        const fallbackBufferIndex = this.document.getRoot().listBuffers().indexOf(fallbackBuffer);
        let nextID = 1;
        const parentToID = /* @__PURE__ */ new Map();
        const getParentID = (property) => {
          for (const parent of graph.listParents(property)) {
            if (parent.propertyType === _gltf_transform_core.PropertyType.ROOT) continue;
            let id = parentToID.get(property);
            if (id === void 0) parentToID.set(property, id = nextID++);
            return id;
          }
          return -1;
        };
        this._encoderFallbackBuffer = fallbackBuffer;
        this._encoderBufferViews = {};
        this._encoderBufferViewData = {};
        this._encoderBufferViewAccessors = {};
        for (const accessor of this.document.getRoot().listAccessors()) {
          if (getTargetPath(accessor) === "weights") continue;
          if (accessor.getSparse()) continue;
          const usage = context.getAccessorUsage(accessor);
          const parentID = context.accessorUsageGroupedByParent.has(usage) ? getParentID(accessor) : null;
          const mode = getMeshoptMode(accessor, usage);
          const filter = options.method === "filter" ? getMeshoptFilter(accessor, this.document) : { filter: "NONE" };
          const preparedAccessor = prepareAccessor(accessor, encoder, mode, filter);
          const { array, byteStride } = preparedAccessor;
          const buffer = accessor.getBuffer();
          if (!buffer) throw new Error(`${EXT_MESHOPT_COMPRESSION}: Missing buffer for accessor.`);
          const bufferIndex = this.document.getRoot().listBuffers().indexOf(buffer);
          const key = [
            usage,
            parentID,
            mode,
            filter.filter,
            byteStride,
            bufferIndex
          ].join(":");
          let bufferView = this._encoderBufferViews[key];
          let bufferViewData = this._encoderBufferViewData[key];
          let bufferViewAccessors = this._encoderBufferViewAccessors[key];
          if (!bufferView || !bufferViewData) {
            bufferViewAccessors = this._encoderBufferViewAccessors[key] = [];
            bufferViewData = this._encoderBufferViewData[key] = [];
            bufferView = this._encoderBufferViews[key] = {
              buffer: fallbackBufferIndex,
              target: _gltf_transform_core.WriterContext.USAGE_TO_TARGET[usage],
              byteOffset: 0,
              byteLength: 0,
              byteStride: usage === _gltf_transform_core.WriterContext.BufferViewUsage.ARRAY_BUFFER ? byteStride : void 0,
              extensions: { [EXT_MESHOPT_COMPRESSION]: {
                buffer: bufferIndex,
                byteOffset: 0,
                byteLength: 0,
                mode,
                filter: filter.filter !== "NONE" ? filter.filter : void 0,
                byteStride,
                count: 0
              } }
            };
          }
          const accessorDef = context.createAccessorDef(accessor);
          accessorDef.componentType = preparedAccessor.componentType;
          accessorDef.normalized = preparedAccessor.normalized;
          accessorDef.byteOffset = bufferView.byteLength;
          if (accessorDef.min && preparedAccessor.min) accessorDef.min = preparedAccessor.min;
          if (accessorDef.max && preparedAccessor.max) accessorDef.max = preparedAccessor.max;
          context.accessorIndexMap.set(accessor, json.accessors.length);
          json.accessors.push(accessorDef);
          bufferViewAccessors.push(accessorDef);
          bufferViewData.push(new Uint8Array(array.buffer, array.byteOffset, array.byteLength));
          bufferView.byteLength += array.byteLength;
          bufferView.extensions.EXT_meshopt_compression.count += accessor.getCount();
        }
      }
      /** @internal Writes compressed buffer views. */
      _prewriteBuffers(context) {
        const encoder = this._encoder;
        for (const key in this._encoderBufferViews) {
          const bufferView = this._encoderBufferViews[key];
          const bufferViewData = this._encoderBufferViewData[key];
          const buffer = this.document.getRoot().listBuffers()[bufferView.extensions[EXT_MESHOPT_COMPRESSION].buffer];
          const otherBufferViews = context.otherBufferViews.get(buffer) || [];
          const { count, byteStride, mode } = bufferView.extensions[EXT_MESHOPT_COMPRESSION];
          const srcArray = _gltf_transform_core.BufferUtils.concat(bufferViewData);
          const dstArray = encoder.encodeGltfBuffer(srcArray, count, byteStride, mode);
          const compressedData = _gltf_transform_core.BufferUtils.pad(dstArray);
          bufferView.extensions[EXT_MESHOPT_COMPRESSION].byteLength = dstArray.byteLength;
          bufferViewData.length = 0;
          bufferViewData.push(compressedData);
          otherBufferViews.push(compressedData);
          context.otherBufferViews.set(buffer, otherBufferViews);
        }
      }
      /** @hidden Puts encoded data into glTF output. */
      write(context) {
        let fallbackBufferByteOffset = 0;
        for (const key in this._encoderBufferViews) {
          const bufferView = this._encoderBufferViews[key];
          const bufferViewData = this._encoderBufferViewData[key][0];
          const bufferViewIndex = context.otherBufferViewsIndexMap.get(bufferViewData);
          const bufferViewAccessors = this._encoderBufferViewAccessors[key];
          for (const accessorDef of bufferViewAccessors) accessorDef.bufferView = bufferViewIndex;
          const finalBufferViewDef = context.jsonDoc.json.bufferViews[bufferViewIndex];
          const compressedByteOffset = finalBufferViewDef.byteOffset || 0;
          Object.assign(finalBufferViewDef, bufferView);
          finalBufferViewDef.byteOffset = fallbackBufferByteOffset;
          const bufferViewExtensionDef = finalBufferViewDef.extensions[EXT_MESHOPT_COMPRESSION];
          bufferViewExtensionDef.byteOffset = compressedByteOffset;
          fallbackBufferByteOffset += _gltf_transform_core.BufferUtils.padNumber(bufferView.byteLength);
        }
        const fallbackBuffer = this._encoderFallbackBuffer;
        const fallbackBufferIndex = context.bufferIndexMap.get(fallbackBuffer);
        const fallbackBufferDef = context.jsonDoc.json.buffers[fallbackBufferIndex];
        fallbackBufferDef.byteLength = fallbackBufferByteOffset;
        fallbackBufferDef.extensions = { [EXT_MESHOPT_COMPRESSION]: { fallback: true } };
        fallbackBuffer.dispose();
        return this;
      }
    };
    var StructuralMetadata = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = EXT_STRUCTURAL_METADATA;
      init() {
        this.extensionName = EXT_STRUCTURAL_METADATA;
        this.propertyType = "StructuralMetadata";
        this.parentTypes = [_gltf_transform_core.PropertyType.ROOT];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          schema: null,
          schemaUri: "",
          propertyTables: new _gltf_transform_core.RefList(),
          propertyTextures: new _gltf_transform_core.RefList(),
          propertyAttributes: new _gltf_transform_core.RefList()
        });
      }
      getSchema() {
        return this.getRef("schema");
      }
      setSchema(schema) {
        return this.setRef("schema", schema);
      }
      getSchemaUri() {
        return this.get("schemaUri");
      }
      setSchemaUri(schemaUri) {
        return this.set("schemaUri", schemaUri);
      }
      listPropertyTables() {
        return this.listRefs("propertyTables");
      }
      addPropertyTable(propertyTable) {
        return this.addRef("propertyTables", propertyTable);
      }
      removePropertyTable(propertyTable) {
        return this.removeRef("propertyTables", propertyTable);
      }
      listPropertyTextures() {
        return this.listRefs("propertyTextures");
      }
      addPropertyTexture(propertyTexture) {
        return this.addRef("propertyTextures", propertyTexture);
      }
      removePropertyTexture(propertyTexture) {
        return this.removeRef("propertyTextures", propertyTexture);
      }
      listPropertyAttributes() {
        return this.listRefs("propertyAttributes");
      }
      addPropertyAttribute(propertyAttribute) {
        return this.addRef("propertyAttributes", propertyAttribute);
      }
      removePropertyAttribute(propertyAttribute) {
        return this.removeRef("propertyAttributes", propertyAttribute);
      }
    };
    var Schema = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = EXT_STRUCTURAL_METADATA;
      init() {
        this.extensionName = EXT_STRUCTURAL_METADATA;
        this.propertyType = "Schema";
        this.parentTypes = ["StructuralMetadata"];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          description: "",
          version: "",
          classes: new _gltf_transform_core.RefMap(),
          enums: new _gltf_transform_core.RefMap()
        });
      }
      getId() {
        return this.get("id");
      }
      setId(name) {
        return this.set("id", name);
      }
      getDescription() {
        return this.get("description");
      }
      setDescription(description) {
        return this.set("description", description);
      }
      getVersion() {
        return this.get("version");
      }
      setVersion(version) {
        return this.set("version", version);
      }
      setClass(key, value) {
        return this.setRefMap("classes", key, value);
      }
      getClass(key) {
        return this.getRefMap("classes", key);
      }
      listClassKeys() {
        return this.listRefMapKeys("classes");
      }
      listClassValues() {
        return this.listRefMapValues("classes");
      }
      setEnum(key, value) {
        return this.setRefMap("enums", key, value);
      }
      getEnum(key) {
        return this.getRefMap("enums", key);
      }
      listEnumKeys() {
        return this.listRefMapKeys("enums");
      }
      listEnumValues() {
        return this.listRefMapValues("enums");
      }
    };
    var Class = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = EXT_STRUCTURAL_METADATA;
      init() {
        this.extensionName = EXT_STRUCTURAL_METADATA;
        this.propertyType = "Class";
        this.parentTypes = ["Schema"];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          description: "",
          properties: new _gltf_transform_core.RefMap()
        });
      }
      getDescription() {
        return this.get("description");
      }
      setDescription(description) {
        return this.set("description", description);
      }
      setProperty(key, value) {
        return this.setRefMap("properties", key, value);
      }
      getProperty(key) {
        return this.getRefMap("properties", key);
      }
      listPropertyKeys() {
        return this.listRefMapKeys("properties");
      }
      listPropertyValues() {
        return this.listRefMapValues("properties");
      }
    };
    var ClassProperty = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = EXT_STRUCTURAL_METADATA;
      init() {
        this.extensionName = EXT_STRUCTURAL_METADATA;
        this.propertyType = "ClassProperty";
        this.parentTypes = ["Class"];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          description: "",
          componentType: null,
          enumType: null,
          array: null,
          count: null,
          normalized: null,
          offset: null,
          scale: null,
          max: null,
          min: null,
          required: null,
          noData: null,
          default: null
        });
      }
      getDescription() {
        return this.get("description");
      }
      setDescription(description) {
        return this.set("description", description);
      }
      getType() {
        return this.get("type");
      }
      setType(type) {
        return this.set("type", type);
      }
      getComponentType() {
        return this.get("componentType");
      }
      setComponentType(componentType) {
        return this.set("componentType", componentType);
      }
      getEnumType() {
        return this.get("enumType");
      }
      setEnumType(enumType) {
        return this.set("enumType", enumType);
      }
      getArray() {
        return this.get("array");
      }
      setArray(array) {
        return this.set("array", array);
      }
      getCount() {
        return this.get("count");
      }
      setCount(count) {
        return this.set("count", count);
      }
      getNormalized() {
        return this.get("normalized");
      }
      setNormalized(normalized) {
        return this.set("normalized", normalized);
      }
      getOffset() {
        return this.get("offset");
      }
      setOffset(offset) {
        return this.set("offset", offset);
      }
      getScale() {
        return this.get("scale");
      }
      setScale(scale) {
        return this.set("scale", scale);
      }
      getMax() {
        return this.get("max");
      }
      setMax(max) {
        return this.set("max", max);
      }
      getMin() {
        return this.get("min");
      }
      setMin(min) {
        return this.set("min", min);
      }
      getRequired() {
        return this.get("required");
      }
      setRequired(required) {
        return this.set("required", required);
      }
      getNoData() {
        return this.get("noData");
      }
      setNoData(noData) {
        return this.set("noData", noData);
      }
      getDefault() {
        return this.get("default");
      }
      setDefault(defaultValue) {
        return this.set("default", defaultValue);
      }
    };
    var Enum = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = EXT_STRUCTURAL_METADATA;
      init() {
        this.extensionName = EXT_STRUCTURAL_METADATA;
        this.propertyType = "Enum";
        this.parentTypes = ["Schema"];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          description: "",
          valueType: "UINT16",
          values: new _gltf_transform_core.RefList()
        });
      }
      getDescription() {
        return this.get("description");
      }
      setDescription(description) {
        return this.set("description", description);
      }
      getValueType() {
        return this.get("valueType");
      }
      setValueType(valueType) {
        return this.set("valueType", valueType);
      }
      listValues() {
        return this.listRefs("values");
      }
      addEnumValue(enumValue) {
        return this.addRef("values", enumValue);
      }
      removeEnumValue(enumValue) {
        return this.removeRef("values", enumValue);
      }
    };
    var EnumValue = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = EXT_STRUCTURAL_METADATA;
      init() {
        this.extensionName = EXT_STRUCTURAL_METADATA;
        this.propertyType = "EnumValue";
        this.parentTypes = ["Enum"];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), { description: null });
      }
      getDescription() {
        return this.get("description");
      }
      setDescription(description) {
        return this.set("description", description);
      }
      getValue() {
        return this.get("value");
      }
      setValue(value) {
        return this.set("value", value);
      }
    };
    var PropertyTable = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = EXT_STRUCTURAL_METADATA;
      init() {
        this.extensionName = EXT_STRUCTURAL_METADATA;
        this.propertyType = "PropertyTable";
        this.parentTypes = ["StructuralMetadata"];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), { properties: new _gltf_transform_core.RefMap() });
      }
      getClass() {
        return this.get("class");
      }
      setClass(className) {
        return this.set("class", className);
      }
      getCount() {
        return this.get("count");
      }
      setCount(count) {
        return this.set("count", count);
      }
      setProperty(key, value) {
        return this.setRefMap("properties", key, value);
      }
      getProperty(key) {
        return this.getRefMap("properties", key);
      }
      listPropertyKeys() {
        return this.listRefMapKeys("properties");
      }
      listPropertyValues() {
        return this.listRefMapValues("properties");
      }
    };
    var PropertyTableProperty = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = EXT_STRUCTURAL_METADATA;
      init() {
        this.extensionName = EXT_STRUCTURAL_METADATA;
        this.propertyType = "PropertyTableProperty";
        this.parentTypes = ["PropertyTable"];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          arrayOffsets: null,
          stringOffsets: null,
          arrayOffsetType: null,
          stringOffsetType: null,
          offset: null,
          scale: null,
          max: null,
          min: null
        });
      }
      getValues() {
        return this.get("values");
      }
      setValues(values) {
        return this.set("values", values);
      }
      getArrayOffsets() {
        return this.get("arrayOffsets");
      }
      setArrayOffsets(arrayOffsets) {
        return this.set("arrayOffsets", arrayOffsets);
      }
      getStringOffsets() {
        return this.get("stringOffsets");
      }
      setStringOffsets(stringOffsets) {
        return this.set("stringOffsets", stringOffsets);
      }
      getArrayOffsetType() {
        return this.get("arrayOffsetType");
      }
      setArrayOffsetType(arrayOffsetType) {
        return this.set("arrayOffsetType", arrayOffsetType);
      }
      getStringOffsetType() {
        return this.get("stringOffsetType");
      }
      setStringOffsetType(stringOffsetType) {
        return this.set("stringOffsetType", stringOffsetType);
      }
      getOffset() {
        return this.get("offset");
      }
      setOffset(offset) {
        return this.set("offset", offset);
      }
      getScale() {
        return this.get("scale");
      }
      setScale(scale) {
        return this.set("scale", scale);
      }
      getMax() {
        return this.get("max");
      }
      setMax(max) {
        return this.set("max", max);
      }
      getMin() {
        return this.get("min");
      }
      setMin(min) {
        return this.set("min", min);
      }
    };
    var PropertyTexture = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = EXT_STRUCTURAL_METADATA;
      init() {
        this.extensionName = EXT_STRUCTURAL_METADATA;
        this.propertyType = "PropertyTexture";
        this.parentTypes = ["StructuralMetadata"];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), { properties: new _gltf_transform_core.RefMap() });
      }
      getClass() {
        return this.get("class");
      }
      setClass(_class) {
        return this.set("class", _class);
      }
      setProperty(key, value) {
        return this.setRefMap("properties", key, value);
      }
      getProperty(key) {
        return this.getRefMap("properties", key);
      }
      listPropertyKeys() {
        return this.listRefMapKeys("properties");
      }
      listPropertyValues() {
        return this.listRefMapValues("properties");
      }
    };
    var PropertyTextureProperty = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = EXT_STRUCTURAL_METADATA;
      init() {
        this.extensionName = EXT_STRUCTURAL_METADATA;
        this.propertyType = "PropertyTextureProperty";
        this.parentTypes = ["PropertyTexture"];
      }
      getDefaults() {
        const defaultTextureInfo = new _gltf_transform_core.TextureInfo(this.graph, "textureInfo");
        defaultTextureInfo.setMinFilter(_gltf_transform_core.TextureInfo.MagFilter.NEAREST);
        defaultTextureInfo.setMagFilter(_gltf_transform_core.TextureInfo.MagFilter.NEAREST);
        return Object.assign(super.getDefaults(), {
          channels: [0],
          texture: null,
          textureInfo: defaultTextureInfo,
          offset: null,
          scale: null,
          max: null,
          min: null
        });
      }
      getChannels() {
        return this.get("channels");
      }
      setChannels(channels) {
        return this.set("channels", channels);
      }
      getTexture() {
        return this.getRef("texture");
      }
      setTexture(texture) {
        return this.setRef("texture", texture);
      }
      getTextureInfo() {
        return this.getRef("texture") ? this.getRef("textureInfo") : null;
      }
      getOffset() {
        return this.get("offset");
      }
      setOffset(offset) {
        return this.set("offset", offset);
      }
      getScale() {
        return this.get("scale");
      }
      setScale(scale) {
        return this.set("scale", scale);
      }
      getMax() {
        return this.get("max");
      }
      setMax(max) {
        return this.set("max", max);
      }
      getMin() {
        return this.get("min");
      }
      setMin(min) {
        return this.set("min", min);
      }
    };
    var PropertyAttribute = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = EXT_STRUCTURAL_METADATA;
      init() {
        this.extensionName = EXT_STRUCTURAL_METADATA;
        this.propertyType = "PropertyAttribute";
        this.parentTypes = ["StructuralMetadata"];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), { properties: new _gltf_transform_core.RefMap() });
      }
      getClass() {
        return this.get("class");
      }
      setClass(_class) {
        return this.set("class", _class);
      }
      setProperty(key, value) {
        return this.setRefMap("properties", key, value);
      }
      getProperty(key) {
        return this.getRefMap("properties", key);
      }
      listPropertyKeys() {
        return this.listRefMapKeys("properties");
      }
      listPropertyValues() {
        return this.listRefMapValues("properties");
      }
    };
    var PropertyAttributeProperty = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = EXT_STRUCTURAL_METADATA;
      init() {
        this.extensionName = EXT_STRUCTURAL_METADATA;
        this.propertyType = "PropertyAttributeProperty";
        this.parentTypes = ["PropertyAttribute"];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          offset: null,
          scale: null,
          max: null,
          min: null
        });
      }
      getAttribute() {
        return this.get("attribute");
      }
      setAttribute(attribute) {
        return this.set("attribute", attribute);
      }
      getOffset() {
        return this.get("offset");
      }
      setOffset(offset) {
        return this.set("offset", offset);
      }
      getScale() {
        return this.get("scale");
      }
      setScale(scale) {
        return this.set("scale", scale);
      }
      getMax() {
        return this.get("max");
      }
      setMax(max) {
        return this.set("max", max);
      }
      getMin() {
        return this.get("min");
      }
      setMin(min) {
        return this.set("min", min);
      }
    };
    var NodeStructuralMetadata = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = EXT_STRUCTURAL_METADATA;
      init() {
        this.extensionName = EXT_STRUCTURAL_METADATA;
        this.propertyType = "NodeStructuralMetadata";
        this.parentTypes = [_gltf_transform_core.PropertyType.NODE];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          class: "",
          properties: {}
        });
      }
      getClass() {
        return this.get("class");
      }
      setClass(className) {
        return this.set("class", className);
      }
      getProperties() {
        return this.get("properties");
      }
      setProperties(properties) {
        return this.set("properties", properties);
      }
    };
    var MeshPrimitiveStructuralMetadata = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = EXT_STRUCTURAL_METADATA;
      init() {
        this.extensionName = EXT_STRUCTURAL_METADATA;
        this.propertyType = "MeshPrimitiveStructuralMetadata";
        this.parentTypes = [_gltf_transform_core.PropertyType.PRIMITIVE];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          propertyTextures: new _gltf_transform_core.RefList(),
          propertyAttributes: new _gltf_transform_core.RefList()
        });
      }
      listPropertyTextures() {
        return this.listRefs("propertyTextures");
      }
      addPropertyTexture(propertyTexture) {
        return this.addRef("propertyTextures", propertyTexture);
      }
      removePropertyTexture(propertyTexture) {
        return this.removeRef("propertyTextures", propertyTexture);
      }
      listPropertyAttributes() {
        return this.listRefs("propertyAttributes");
      }
      addPropertyAttribute(propertyAttribute) {
        return this.addRef("propertyAttributes", propertyAttribute);
      }
      removePropertyAttribute(propertyAttribute) {
        return this.removeRef("propertyAttributes", propertyAttribute);
      }
    };
    var EXTStructuralMetadata = class extends _gltf_transform_core.Extension {
      extensionName = EXT_STRUCTURAL_METADATA;
      static EXTENSION_NAME = EXT_STRUCTURAL_METADATA;
      /**
      * Must preparate buffer data, because property tables directly
      * reference buffer views, not accessors.
      *
      * @hidden
      */
      prewriteTypes = [_gltf_transform_core.PropertyType.BUFFER];
      /**
      * Must read EXT_structural_metadata before EXT_mesh_features.
      *
      * @hidden
      */
      prereadTypes = [_gltf_transform_core.PropertyType.SCENE];
      createStructuralMetadata() {
        return new StructuralMetadata(this.document.getGraph());
      }
      createSchema() {
        return new Schema(this.document.getGraph());
      }
      createClass() {
        return new Class(this.document.getGraph());
      }
      createClassProperty() {
        return new ClassProperty(this.document.getGraph());
      }
      createEnum() {
        return new Enum(this.document.getGraph());
      }
      createEnumValue() {
        return new EnumValue(this.document.getGraph());
      }
      createPropertyTable() {
        return new PropertyTable(this.document.getGraph());
      }
      createPropertyTableProperty() {
        return new PropertyTableProperty(this.document.getGraph());
      }
      createPropertyTexture() {
        return new PropertyTexture(this.document.getGraph());
      }
      createPropertyTextureProperty() {
        return new PropertyTextureProperty(this.document.getGraph());
      }
      createPropertyAttribute() {
        return new PropertyAttribute(this.document.getGraph());
      }
      createPropertyAttributeProperty() {
        return new PropertyAttributeProperty(this.document.getGraph());
      }
      createNodeStructuralMetadata() {
        return new NodeStructuralMetadata(this.document.getGraph());
      }
      createMeshPrimitiveStructuralMetadata() {
        return new MeshPrimitiveStructuralMetadata(this.document.getGraph());
      }
      read(_context) {
        return this;
      }
      preread(context) {
        const root = this.document.getRoot();
        const { json } = context.jsonDoc;
        const structuralMetadataDef = json.extensions[EXT_STRUCTURAL_METADATA];
        const structuralMetadata = _readStructuralMetadata(this, context, structuralMetadataDef);
        root.setExtension(EXT_STRUCTURAL_METADATA, structuralMetadata);
        (json.meshes || []).forEach((meshDef, meshIndex) => {
          const primitives = context.meshes[meshIndex].listPrimitives();
          (meshDef.primitives || []).forEach((primDef, primIndex) => {
            const prim = primitives[primIndex];
            this._readPrimitive(structuralMetadata, prim, primDef);
          });
        });
        (json.nodes || []).forEach((nodeDef, nodeIndex) => {
          this._readNode(context.nodes[nodeIndex], nodeDef);
        });
        return this;
      }
      /** @hidden */
      _readPrimitive(structuralMetadata, prim, primDef) {
        if (!primDef.extensions || !primDef.extensions["EXT_structural_metadata"]) return;
        const meshPrimitiveStructuralMetadata = this.createMeshPrimitiveStructuralMetadata();
        const meshPrimitiveStructuralMetadataDef = primDef.extensions[EXT_STRUCTURAL_METADATA];
        const propertyTextures = structuralMetadata.listPropertyTextures();
        const propertyTextureIndexDefs = meshPrimitiveStructuralMetadataDef.propertyTextures || [];
        for (const propertyTextureIndexDef of propertyTextureIndexDefs) {
          const propertyTexture = propertyTextures[propertyTextureIndexDef];
          meshPrimitiveStructuralMetadata.addPropertyTexture(propertyTexture);
        }
        const propertyAttributes = structuralMetadata.listPropertyAttributes();
        const propertyAttributeIndexDefs = meshPrimitiveStructuralMetadataDef.propertyAttributes || [];
        for (const propertyAttributeIndexDef of propertyAttributeIndexDefs) {
          const propertyAttribute = propertyAttributes[propertyAttributeIndexDef];
          meshPrimitiveStructuralMetadata.addPropertyAttribute(propertyAttribute);
        }
        prim.setExtension(EXT_STRUCTURAL_METADATA, meshPrimitiveStructuralMetadata);
      }
      /** @hidden */
      _readNode(node, nodeDef) {
        if (!nodeDef.extensions || !nodeDef.extensions["EXT_structural_metadata"]) return;
        const nodeStructuralMetadataDef = nodeDef.extensions[EXT_STRUCTURAL_METADATA];
        const nodeStructuralMetadata = this.createNodeStructuralMetadata().setClass(nodeStructuralMetadataDef.class).setProperties(nodeStructuralMetadataDef.properties);
        node.setExtension(EXT_STRUCTURAL_METADATA, nodeStructuralMetadata);
      }
      write(context) {
        const root = this.document.getRoot();
        const structuralMetadata = root.getExtension(EXT_STRUCTURAL_METADATA);
        if (!structuralMetadata) return this;
        const gltfDef = context.jsonDoc.json;
        const structuralMetadataDef = _writeStructuralMetadataDef(context, structuralMetadata);
        gltfDef.extensions = gltfDef.extensions || {};
        gltfDef.extensions[EXT_STRUCTURAL_METADATA] = structuralMetadataDef;
        const meshes = root.listMeshes();
        const meshDefs = gltfDef.meshes;
        if (meshDefs) for (const mesh of meshes) {
          const meshDef = meshDefs[context.meshIndexMap.get(mesh)];
          mesh.listPrimitives().forEach((prim, primIndex) => {
            const primDef = meshDef.primitives[primIndex];
            this._writePrimitive(structuralMetadata, prim, primDef);
          });
        }
        const nodes = root.listNodes();
        const nodeDefs = gltfDef.nodes;
        if (nodeDefs) for (const node of nodes) {
          const nodeIndex = context.nodeIndexMap.get(node);
          this._writeNode(node, nodeDefs[nodeIndex]);
        }
        return this;
      }
      /** @hidden */
      _writePrimitive(structuralMetadata, prim, primDef) {
        const meshPrimitiveStructuralMetadata = prim.getExtension(EXT_STRUCTURAL_METADATA);
        if (!meshPrimitiveStructuralMetadata) return;
        const globalPropertyTextures = structuralMetadata.listPropertyTextures();
        const globalPropertyAttributes = structuralMetadata.listPropertyAttributes();
        let propertyTextureDefs;
        let propertyAttributeDefs;
        const propertyTextures = meshPrimitiveStructuralMetadata.listPropertyTextures();
        if (propertyTextures.length > 0) {
          propertyTextureDefs = [];
          for (const propertyTexture of propertyTextures) {
            const index = globalPropertyTextures.indexOf(propertyTexture);
            if (index >= 0) propertyTextureDefs.push(index);
            else throw new Error(`${EXT_STRUCTURAL_METADATA}: Invalid property texture in mesh primitive`);
          }
        }
        const propertyAttributes = meshPrimitiveStructuralMetadata.listPropertyAttributes();
        if (propertyAttributes.length > 0) {
          propertyAttributeDefs = [];
          for (const propertyAttribute of propertyAttributes) {
            const index = globalPropertyAttributes.indexOf(propertyAttribute);
            if (index >= 0) propertyAttributeDefs.push(index);
            else throw new Error(`${EXT_STRUCTURAL_METADATA}: Invalid property attribute in mesh primitive`);
          }
        }
        const meshPrimitiveStructuralMetadataDef = {
          propertyTextures: propertyTextureDefs,
          propertyAttributes: propertyAttributeDefs
        };
        primDef.extensions = primDef.extensions || {};
        primDef.extensions[EXT_STRUCTURAL_METADATA] = meshPrimitiveStructuralMetadataDef;
      }
      /** @hidden */
      _writeNode(node, nodeDef) {
        const nodeStructuralMetadata = node.getExtension("EXT_structural_metadata");
        if (!nodeStructuralMetadata) return;
        nodeDef.extensions = nodeDef.extensions || {};
        nodeDef.extensions[EXT_STRUCTURAL_METADATA] = {
          class: nodeStructuralMetadata.getClass(),
          properties: nodeStructuralMetadata.getProperties()
        };
      }
      prewrite(context, propertyType) {
        if (propertyType === _gltf_transform_core.PropertyType.BUFFER) this._prewriteBuffers(context);
        return this;
      }
      /**
      * Collects all buffer views that are referred to by the property tables, and
      * store them as "otherBufferViews" of the writer context (for the main
      * buffer), to make sure that they are part of the buffer when it is
      * eventually written in Writer.ts.
      *
      * @hidden
      */
      _prewriteBuffers(context) {
        const document2 = this.document;
        const structuralMetadata = document2.getRoot().getExtension(EXT_STRUCTURAL_METADATA);
        context.jsonDoc.json.bufferViews ||= [];
        for (const propertyTable of structuralMetadata.listPropertyTables()) for (const propertyValue of propertyTable.listPropertyValues()) {
          const otherBufferViews = getOrCreateOtherBufferViews(document2, context);
          otherBufferViews.push(propertyValue.getValues());
          const arrayOffsets = propertyValue.getArrayOffsets();
          if (arrayOffsets) otherBufferViews.push(arrayOffsets);
          const stringOffsets = propertyValue.getStringOffsets();
          if (stringOffsets) otherBufferViews.push(stringOffsets);
        }
      }
    };
    function _readStructuralMetadata(ext, context, structuralMetadataDef) {
      const structuralMetadata = ext.createStructuralMetadata();
      if (structuralMetadataDef.schema !== void 0) {
        const schema = _readSchema(ext, structuralMetadataDef.schema);
        structuralMetadata.setSchema(schema);
      } else if (structuralMetadataDef.schemaUri) {
        const schemaUri = structuralMetadataDef.schemaUri;
        structuralMetadata.setSchemaUri(schemaUri);
      }
      const propertyTextureDefs = structuralMetadataDef.propertyTextures || [];
      for (const propertyTextureDef of propertyTextureDefs) {
        const propertyTexture = _readPropertyTexture(ext, context, propertyTextureDef);
        structuralMetadata.addPropertyTexture(propertyTexture);
      }
      const propertyTableDefs = structuralMetadataDef.propertyTables || [];
      for (const propertyTableDef of propertyTableDefs) {
        const propertyTable = _readPropertyTable(ext, context, propertyTableDef);
        structuralMetadata.addPropertyTable(propertyTable);
      }
      const propertyAttributeDefs = structuralMetadataDef.propertyAttributes || [];
      for (const propertyAttributeDef of propertyAttributeDefs) {
        const propertyAttribute = _readPropertyAttribute(ext, propertyAttributeDef);
        structuralMetadata.addPropertyAttribute(propertyAttribute);
      }
      return structuralMetadata;
    }
    function _readSchema(ext, schemaDef) {
      const schema = ext.createSchema().setId(schemaDef.id);
      if (schemaDef.name !== void 0) schema.setName(schemaDef.name);
      if (schemaDef.description !== void 0) schema.setDescription(schemaDef.description);
      if (schemaDef.version !== void 0) schema.setVersion(schemaDef.version);
      const classes = schemaDef.classes || {};
      for (const classKey of Object.keys(classes)) {
        const classDef = classes[classKey];
        schema.setClass(classKey, _readClass(ext, classDef));
      }
      const enums = schemaDef.enums || {};
      for (const enumKey of Object.keys(enums)) schema.setEnum(enumKey, _readEnum(ext, enums[enumKey]));
      return schema;
    }
    function _readClass(ext, classDef) {
      const classObject = ext.createClass();
      if (classDef.name !== void 0) classObject.setName(classDef.name);
      if (classDef.description !== void 0) classObject.setDescription(classDef.description);
      const properties = classDef.properties || {};
      for (const classPropertyKey of Object.keys(properties)) {
        const classProperty = _readClassProperty(ext, properties[classPropertyKey]);
        classObject.setProperty(classPropertyKey, classProperty);
      }
      return classObject;
    }
    function _readClassProperty(ext, classPropertyDef) {
      const classProperty = ext.createClassProperty().setType(classPropertyDef.type);
      if (classPropertyDef.name !== void 0) classProperty.setName(classPropertyDef.name);
      if (classPropertyDef.description !== void 0) classProperty.setDescription(classPropertyDef.description);
      if (classPropertyDef.componentType !== void 0) classProperty.setComponentType(classPropertyDef.componentType);
      if (classPropertyDef.enumType !== void 0) classProperty.setEnumType(classPropertyDef.enumType);
      if (classPropertyDef.array !== void 0) classProperty.setArray(classPropertyDef.array);
      if (classPropertyDef.count !== void 0) classProperty.setCount(classPropertyDef.count);
      if (classPropertyDef.normalized !== void 0) classProperty.setNormalized(classPropertyDef.normalized);
      if (classPropertyDef.offset !== void 0) classProperty.setOffset(classPropertyDef.offset);
      if (classPropertyDef.scale !== void 0) classProperty.setScale(classPropertyDef.scale);
      if (classPropertyDef.max !== void 0) classProperty.setMax(classPropertyDef.max);
      if (classPropertyDef.min !== void 0) classProperty.setMin(classPropertyDef.min);
      if (classPropertyDef.required !== void 0) classProperty.setRequired(classPropertyDef.required);
      if (classPropertyDef.noData !== void 0) classProperty.setNoData(classPropertyDef.noData);
      if (classPropertyDef.default !== void 0) classProperty.setDefault(classPropertyDef.default);
      return classProperty;
    }
    function _readEnum(ext, enumDef) {
      const enumObject = ext.createEnum();
      if (enumDef.name !== void 0) enumObject.setName(enumDef.name);
      if (enumDef.description !== void 0) enumObject.setDescription(enumDef.description);
      if (enumDef.valueType !== void 0) enumObject.setValueType(enumDef.valueType);
      const valueDefs = enumDef.values || {};
      for (const valueDef of valueDefs) enumObject.addEnumValue(_readEnumValue(ext, valueDef));
      return enumObject;
    }
    function _readEnumValue(ext, enumValueDef) {
      const enumValue = ext.createEnumValue();
      if (enumValueDef.name !== void 0) enumValue.setName(enumValueDef.name);
      if (enumValueDef.description !== void 0) enumValue.setDescription(enumValueDef.description);
      if (enumValueDef.value !== void 0) enumValue.setValue(enumValueDef.value);
      return enumValue;
    }
    function _readPropertyTexture(ext, context, propertyTextureDef) {
      const propertyTexture = ext.createPropertyTexture();
      propertyTexture.setClass(propertyTextureDef.class);
      if (propertyTextureDef.name !== void 0) propertyTexture.setName(propertyTextureDef.name);
      const properties = propertyTextureDef.properties || {};
      for (const propertyKey of Object.keys(properties)) {
        const propertyTextureProperty = _readPropertyTextureProperty(ext, context, properties[propertyKey]);
        propertyTexture.setProperty(propertyKey, propertyTextureProperty);
      }
      return propertyTexture;
    }
    function _readPropertyTextureProperty(ext, context, propertyTexturePropertyDef) {
      const propertyTextureProperty = ext.createPropertyTextureProperty();
      const textureDefs = context.jsonDoc.json.textures || [];
      if (propertyTexturePropertyDef.channels) propertyTextureProperty.setChannels(propertyTexturePropertyDef.channels);
      const source = textureDefs[propertyTexturePropertyDef.index].source;
      if (source !== void 0) {
        const texture = context.textures[source];
        propertyTextureProperty.setTexture(texture);
        const textureInfo = propertyTextureProperty.getTextureInfo();
        if (textureInfo) context.setTextureInfo(textureInfo, propertyTexturePropertyDef);
      }
      if (propertyTexturePropertyDef.offset !== void 0) propertyTextureProperty.setOffset(propertyTexturePropertyDef.offset);
      if (propertyTexturePropertyDef.scale !== void 0) propertyTextureProperty.setScale(propertyTexturePropertyDef.scale);
      if (propertyTexturePropertyDef.max !== void 0) propertyTextureProperty.setMax(propertyTexturePropertyDef.max);
      if (propertyTexturePropertyDef.min !== void 0) propertyTextureProperty.setMin(propertyTexturePropertyDef.min);
      return propertyTextureProperty;
    }
    function _readPropertyTable(ext, context, propertyTableDef) {
      const propertyTable = ext.createPropertyTable().setClass(propertyTableDef.class).setCount(propertyTableDef.count);
      if (propertyTableDef.name !== void 0) propertyTable.setName(propertyTableDef.name);
      const properties = propertyTableDef.properties || {};
      for (const propertyKey of Object.keys(properties)) {
        const propertyTableProperty = _readPropertyTableProperty(ext, context, properties[propertyKey]);
        propertyTable.setProperty(propertyKey, propertyTableProperty);
      }
      return propertyTable;
    }
    function _readPropertyTableProperty(ext, context, propertyTablePropertyDef) {
      const propertyTableProperty = ext.createPropertyTableProperty();
      const values = getBufferViewData(context, propertyTablePropertyDef.values);
      propertyTableProperty.setValues(values);
      if (propertyTablePropertyDef.arrayOffsets !== void 0) {
        const arrayOffsetsData = getBufferViewData(context, propertyTablePropertyDef.arrayOffsets);
        propertyTableProperty.setArrayOffsets(arrayOffsetsData);
      }
      if (propertyTablePropertyDef.stringOffsets !== void 0) {
        const stringOffsetsData = getBufferViewData(context, propertyTablePropertyDef.stringOffsets);
        propertyTableProperty.setStringOffsets(stringOffsetsData);
      }
      if (propertyTablePropertyDef.arrayOffsetType !== void 0) propertyTableProperty.setArrayOffsetType(propertyTablePropertyDef.arrayOffsetType);
      if (propertyTablePropertyDef.stringOffsetType !== void 0) propertyTableProperty.setStringOffsetType(propertyTablePropertyDef.stringOffsetType);
      if (propertyTablePropertyDef.offset !== void 0) propertyTableProperty.setOffset(propertyTablePropertyDef.offset);
      if (propertyTablePropertyDef.scale !== void 0) propertyTableProperty.setScale(propertyTablePropertyDef.scale);
      if (propertyTablePropertyDef.max !== void 0) propertyTableProperty.setMax(propertyTablePropertyDef.max);
      if (propertyTablePropertyDef.min !== void 0) propertyTableProperty.setMin(propertyTablePropertyDef.min);
      return propertyTableProperty;
    }
    function _readPropertyAttribute(ext, propertyAttributeDef) {
      const propertyAttribute = ext.createPropertyAttribute();
      propertyAttribute.setClass(propertyAttributeDef.class);
      if (propertyAttributeDef.name !== void 0) propertyAttribute.setName(propertyAttributeDef.name);
      const properties = propertyAttributeDef.properties || {};
      for (const propertyKey of Object.keys(properties)) {
        const propertyAttributeProperty = _readPropertyAttributeProperty(ext, properties[propertyKey]);
        propertyAttribute.setProperty(propertyKey, propertyAttributeProperty);
      }
      return propertyAttribute;
    }
    function _readPropertyAttributeProperty(ext, propertyAttributePropertyDef) {
      const propertyAttributeProperty = ext.createPropertyAttributeProperty();
      propertyAttributeProperty.setAttribute(propertyAttributePropertyDef.attribute);
      if (propertyAttributePropertyDef.offset !== void 0) propertyAttributeProperty.setOffset(propertyAttributePropertyDef.offset);
      if (propertyAttributePropertyDef.scale !== void 0) propertyAttributeProperty.setScale(propertyAttributePropertyDef.scale);
      if (propertyAttributePropertyDef.max !== void 0) propertyAttributeProperty.setMax(propertyAttributePropertyDef.max);
      if (propertyAttributePropertyDef.min !== void 0) propertyAttributeProperty.setMin(propertyAttributePropertyDef.min);
      return propertyAttributeProperty;
    }
    function _writeStructuralMetadataDef(context, structuralMetadata) {
      const structuralMetadataDef = {};
      const schema = structuralMetadata.getSchema();
      if (schema) structuralMetadataDef.schema = _writeSchemaDef(schema);
      const schemaUri = structuralMetadata.getSchemaUri();
      if (schemaUri) structuralMetadataDef.schemaUri = schemaUri;
      const propertyTables = structuralMetadata.listPropertyTables();
      if (propertyTables.length > 0) {
        const propertyTableDefs = [];
        for (const propertyTable of propertyTables) {
          const propertyTableDef = _writePropertyTableDef(context, propertyTable);
          propertyTableDefs.push(propertyTableDef);
        }
        structuralMetadataDef.propertyTables = propertyTableDefs;
      }
      const propertyTextures = structuralMetadata.listPropertyTextures();
      if (propertyTextures.length > 0) {
        const propertyTextureDefs = [];
        for (const propertyTexture of propertyTextures) {
          const propertyTextureDef = _writePropertyTextureDef(context, propertyTexture);
          propertyTextureDefs.push(propertyTextureDef);
        }
        structuralMetadataDef.propertyTextures = propertyTextureDefs;
      }
      const propertyAttributes = structuralMetadata.listPropertyAttributes();
      if (propertyAttributes.length > 0) {
        const propertyAttributeDefs = [];
        for (const propertyAttribute of propertyAttributes) {
          const propertyAttributeDef = _writePropertyAttributeDef(propertyAttribute);
          propertyAttributeDefs.push(propertyAttributeDef);
        }
        structuralMetadataDef.propertyAttributes = propertyAttributeDefs;
      }
      return structuralMetadataDef;
    }
    function _writeSchemaDef(schema) {
      const schemaDef = { id: schema.getId() };
      const classKeys = schema.listClassKeys();
      if (classKeys.length > 0) {
        schemaDef.classes = {};
        for (const classKey of classKeys) {
          const classDef = _writeClassDef(schema.getClass(classKey));
          schemaDef.classes[classKey] = classDef;
        }
      }
      const enumKeys = schema.listEnumKeys();
      if (enumKeys.length > 0) {
        schemaDef.enums = {};
        for (const enumKey of enumKeys) {
          const enumDef = _writeEnumDef(schema.getEnum(enumKey));
          schemaDef.enums[enumKey] = enumDef;
        }
      }
      if (schema.getName()) schemaDef.name = schema.getName();
      if (schema.getDescription()) schemaDef.description = schema.getDescription();
      if (schema.getVersion()) schemaDef.version = schema.getVersion();
      return schemaDef;
    }
    function _writeClassDef(classObject) {
      const classDef = {};
      const propertyKeys = classObject.listPropertyKeys();
      if (propertyKeys.length > 0) {
        classDef.properties = {};
        for (const propertyKey of propertyKeys) {
          const propertyObject = classObject.getProperty(propertyKey);
          classDef.properties[propertyKey] = _writeClassPropertyDef(propertyObject);
        }
      }
      if (classObject.getName()) classDef.name = classObject.getName();
      if (classObject.getDescription()) classDef.description = classObject.getDescription();
      return classDef;
    }
    function _writeClassPropertyDef(classProperty) {
      const classPropertyDef = { type: classProperty.getType() };
      if (classProperty.getArray()) classPropertyDef.array = classProperty.getArray();
      if (classProperty.getNormalized()) classPropertyDef.normalized = classProperty.getNormalized();
      if (classProperty.getRequired()) classPropertyDef.required = classProperty.getRequired();
      if (classProperty.getName()) classPropertyDef.name = classProperty.getName();
      if (classProperty.getDescription()) classPropertyDef.description = classProperty.getDescription();
      if (classProperty.getComponentType() != null) classPropertyDef.componentType = classProperty.getComponentType();
      if (classProperty.getEnumType() != null) classPropertyDef.enumType = classProperty.getEnumType();
      if (classProperty.getCount() != null) classPropertyDef.count = classProperty.getCount();
      if (classProperty.getOffset() != null) classPropertyDef.offset = classProperty.getOffset();
      if (classProperty.getScale() != null) classPropertyDef.scale = classProperty.getScale();
      if (classProperty.getMax() != null) classPropertyDef.max = classProperty.getMax();
      if (classProperty.getMin() != null) classPropertyDef.min = classProperty.getMin();
      if (classProperty.getNoData() != null) classPropertyDef.noData = classProperty.getNoData();
      if (classProperty.getDefault() != null) classPropertyDef.default = classProperty.getDefault();
      return classPropertyDef;
    }
    function _writeEnumDef(enumObject) {
      const enumDef = { values: enumObject.listValues().map(_writeEnumValueDef) };
      if (enumObject.getName()) enumDef.name = enumObject.getName();
      if (enumObject.getDescription()) enumDef.description = enumObject.getDescription();
      if (enumObject.getValueType() !== "UINT16") enumDef.valueType = enumObject.getValueType();
      return enumDef;
    }
    function _writeEnumValueDef(enumValue) {
      const enumValueDef = {
        name: enumValue.getName(),
        value: enumValue.getValue()
      };
      if (enumValue.getDescription()) enumValueDef.description = enumValue.getDescription();
      return enumValueDef;
    }
    function _writePropertyTableDef(context, propertyTable) {
      const propertyTableDef = {
        class: propertyTable.getClass(),
        count: propertyTable.getCount()
      };
      if (propertyTable.getName()) propertyTableDef.name = propertyTable.getName();
      const propertyKeys = propertyTable.listPropertyKeys();
      if (propertyKeys.length > 0) {
        propertyTableDef.properties = {};
        for (const propertyKey of propertyKeys) {
          const propertyTablePropertyDef = _writePropertyTablePropertyDef(context, propertyTable.getProperty(propertyKey));
          propertyTableDef.properties[propertyKey] = propertyTablePropertyDef;
        }
      }
      return propertyTableDef;
    }
    function _writePropertyTablePropertyDef(context, propertyTableProperty) {
      const values = propertyTableProperty.getValues();
      const propertyTablePropertyDef = { values: context.otherBufferViewsIndexMap.get(values) };
      if (propertyTableProperty.getArrayOffsets()) {
        const arrayOffsets = propertyTableProperty.getArrayOffsets();
        propertyTablePropertyDef.arrayOffsets = context.otherBufferViewsIndexMap.get(arrayOffsets);
      }
      if (propertyTableProperty.getStringOffsets()) {
        const stringOffsets = propertyTableProperty.getStringOffsets();
        propertyTablePropertyDef.stringOffsets = context.otherBufferViewsIndexMap.get(stringOffsets);
      }
      if (propertyTableProperty.getArrayOffsetType() != null) propertyTablePropertyDef.arrayOffsetType = propertyTableProperty.getArrayOffsetType();
      if (propertyTableProperty.getStringOffsetType() != null) propertyTablePropertyDef.stringOffsetType = propertyTableProperty.getStringOffsetType();
      if (propertyTableProperty.getOffset() != null) propertyTablePropertyDef.offset = propertyTableProperty.getOffset();
      if (propertyTableProperty.getScale() != null) propertyTablePropertyDef.scale = propertyTableProperty.getScale();
      if (propertyTableProperty.getMax() != null) propertyTablePropertyDef.max = propertyTableProperty.getMax();
      if (propertyTableProperty.getMin() != null) propertyTablePropertyDef.min = propertyTableProperty.getMin();
      return propertyTablePropertyDef;
    }
    function _writePropertyAttributeDef(propertyAttribute) {
      const propertyAttributeDef = { class: propertyAttribute.getClass() };
      if (propertyAttribute.getName()) propertyAttributeDef.name = propertyAttribute.getName();
      const propertyKeys = propertyAttribute.listPropertyKeys();
      if (propertyKeys.length > 0) {
        propertyAttributeDef.properties = {};
        for (const propertyKey of propertyKeys) {
          const propertyAttributePropertyDef = _writePropertyAttributePropertyDef(propertyAttribute.getProperty(propertyKey));
          propertyAttributeDef.properties[propertyKey] = propertyAttributePropertyDef;
        }
      }
      return propertyAttributeDef;
    }
    function _writePropertyAttributePropertyDef(propertyAttributeProperty) {
      const propertyAttributePropertyDef = { attribute: propertyAttributeProperty.getAttribute() };
      if (propertyAttributeProperty.getOffset() != null) propertyAttributePropertyDef.offset = propertyAttributeProperty.getOffset();
      if (propertyAttributeProperty.getScale() != null) propertyAttributePropertyDef.scale = propertyAttributeProperty.getScale();
      if (propertyAttributeProperty.getMax() != null) propertyAttributePropertyDef.max = propertyAttributeProperty.getMax();
      if (propertyAttributeProperty.getMin() != null) propertyAttributePropertyDef.min = propertyAttributeProperty.getMin();
      return propertyAttributePropertyDef;
    }
    function _writePropertyTextureDef(context, propertyTexture) {
      const propertyTextureDef = { class: propertyTexture.getClass() };
      if (propertyTexture.getName()) propertyTextureDef.name = propertyTexture.getName();
      const propertyKeys = propertyTexture.listPropertyKeys();
      if (propertyKeys.length > 0) {
        propertyTextureDef.properties = {};
        for (const propertyKey of propertyKeys) {
          const propertyTexturePropertyDef = _writePropertyTexturePropertyDef(context, propertyTexture.getProperty(propertyKey));
          propertyTextureDef.properties[propertyKey] = propertyTexturePropertyDef;
        }
      }
      return propertyTextureDef;
    }
    function _writePropertyTexturePropertyDef(context, propertyTextureProperty) {
      const texture = propertyTextureProperty.getTexture();
      const textureInfo = propertyTextureProperty.getTextureInfo();
      const channels = propertyTextureProperty.getChannels();
      const textureInfoDef = context.createTextureInfoDef(texture, textureInfo);
      if (!_gltf_transform_core.MathUtils.eq(channels, [0])) textureInfoDef.channels = channels;
      if (propertyTextureProperty.getOffset() != null) textureInfoDef.offset = propertyTextureProperty.getOffset();
      if (propertyTextureProperty.getScale() != null) textureInfoDef.scale = propertyTextureProperty.getScale();
      if (propertyTextureProperty.getMax() != null) textureInfoDef.max = propertyTextureProperty.getMax();
      if (propertyTextureProperty.getMin() != null) textureInfoDef.min = propertyTextureProperty.getMin();
      return textureInfoDef;
    }
    function getBufferViewData(context, bufferViewIndex) {
      const jsonDoc = context.jsonDoc;
      const bufferDefs = jsonDoc.json.buffers || [];
      const bufferViewDef = (jsonDoc.json.bufferViews || [])[bufferViewIndex];
      const bufferDef = bufferDefs[bufferViewDef.buffer];
      const bufferData = bufferDef.uri ? jsonDoc.resources[bufferDef.uri] : jsonDoc.resources[_gltf_transform_core.GLB_BUFFER];
      const byteOffset = bufferViewDef.byteOffset || 0;
      const byteLength = bufferViewDef.byteLength;
      return bufferData.slice(byteOffset, byteOffset + byteLength);
    }
    function getOrCreateOtherBufferViews(document2, context) {
      const buffer = document2.getRoot().listBuffers()[0];
      let otherBufferViews = context.otherBufferViews.get(buffer);
      if (!otherBufferViews) {
        otherBufferViews = [];
        context.otherBufferViews.set(buffer, otherBufferViews);
      }
      return otherBufferViews;
    }
    var AVIFImageUtils = class {
      match(array) {
        return array.length >= 12 && _gltf_transform_core.BufferUtils.decodeText(array.slice(4, 12)) === "ftypavif";
      }
      /**
      * Probes size of AVIF or HEIC image. Assumes a single static image, without
      * orientation or other metadata that would affect dimensions.
      */
      getSize(array) {
        if (!this.match(array)) return null;
        const view = new DataView(array.buffer, array.byteOffset, array.byteLength);
        let box = unbox(view, 0);
        if (!box) return null;
        let offset = box.end;
        while (box = unbox(view, offset)) if (box.type === "meta") offset = box.start + 4;
        else if (box.type === "iprp" || box.type === "ipco") offset = box.start;
        else if (box.type === "ispe") return [view.getUint32(box.start + 4), view.getUint32(box.start + 8)];
        else if (box.type === "mdat") break;
        else offset = box.end;
        return null;
      }
      getChannels(_buffer) {
        return 4;
      }
    };
    var EXTTextureAVIF = class extends _gltf_transform_core.Extension {
      extensionName = EXT_TEXTURE_AVIF;
      /** @hidden */
      prereadTypes = [_gltf_transform_core.PropertyType.TEXTURE];
      static EXTENSION_NAME = EXT_TEXTURE_AVIF;
      /** @hidden */
      static register() {
        _gltf_transform_core.ImageUtils.registerFormat("image/avif", new AVIFImageUtils());
      }
      /** @hidden */
      preread(context) {
        (context.jsonDoc.json.textures || []).forEach((textureDef) => {
          if (textureDef.extensions && textureDef.extensions["EXT_texture_avif"]) textureDef.source = textureDef.extensions[EXT_TEXTURE_AVIF].source;
        });
        return this;
      }
      /** @hidden */
      read(_context) {
        return this;
      }
      /** @hidden */
      write(context) {
        const jsonDoc = context.jsonDoc;
        this.document.getRoot().listTextures().forEach((texture) => {
          if (texture.getMimeType() === "image/avif") {
            const imageIndex = context.imageIndexMap.get(texture);
            (jsonDoc.json.textures || []).forEach((textureDef) => {
              if (textureDef.source === imageIndex) {
                textureDef.extensions = textureDef.extensions || {};
                textureDef.extensions[EXT_TEXTURE_AVIF] = { source: textureDef.source };
                delete textureDef.source;
              }
            });
          }
        });
        return this;
      }
    };
    function unbox(data, offset) {
      if (data.byteLength < 4 + offset) return null;
      const size = data.getUint32(offset);
      if (data.byteLength < size + offset || size < 8) return null;
      return {
        type: _gltf_transform_core.BufferUtils.decodeText(new Uint8Array(data.buffer, data.byteOffset + offset + 4, 4)),
        start: offset + 8,
        end: offset + size
      };
    }
    var WEBPImageUtils = class {
      match(array) {
        return array.length >= 12 && array[8] === 87 && array[9] === 69 && array[10] === 66 && array[11] === 80;
      }
      getSize(array) {
        const RIFF = _gltf_transform_core.BufferUtils.decodeText(array.slice(0, 4));
        const WEBP = _gltf_transform_core.BufferUtils.decodeText(array.slice(8, 12));
        if (RIFF !== "RIFF" || WEBP !== "WEBP") return null;
        const view = new DataView(array.buffer, array.byteOffset);
        let offset = 12;
        while (offset < view.byteLength) {
          const chunkId = _gltf_transform_core.BufferUtils.decodeText(new Uint8Array([
            view.getUint8(offset),
            view.getUint8(offset + 1),
            view.getUint8(offset + 2),
            view.getUint8(offset + 3)
          ]));
          const chunkByteLength = view.getUint32(offset + 4, true);
          if (chunkId === "VP8 ") return [view.getInt16(offset + 14, true) & 16383, view.getInt16(offset + 16, true) & 16383];
          else if (chunkId === "VP8L") {
            const b0 = view.getUint8(offset + 9);
            const b1 = view.getUint8(offset + 10);
            const b2 = view.getUint8(offset + 11);
            const b3 = view.getUint8(offset + 12);
            return [1 + ((b1 & 63) << 8 | b0), 1 + ((b3 & 15) << 10 | b2 << 2 | (b1 & 192) >> 6)];
          }
          offset += 8 + chunkByteLength + chunkByteLength % 2;
        }
        return null;
      }
      getChannels(_buffer) {
        return 4;
      }
    };
    var EXTTextureWebP = class extends _gltf_transform_core.Extension {
      extensionName = EXT_TEXTURE_WEBP;
      /** @hidden */
      prereadTypes = [_gltf_transform_core.PropertyType.TEXTURE];
      static EXTENSION_NAME = EXT_TEXTURE_WEBP;
      /** @hidden */
      static register() {
        _gltf_transform_core.ImageUtils.registerFormat("image/webp", new WEBPImageUtils());
      }
      /** @hidden */
      preread(context) {
        (context.jsonDoc.json.textures || []).forEach((textureDef) => {
          if (textureDef.extensions && textureDef.extensions["EXT_texture_webp"]) textureDef.source = textureDef.extensions[EXT_TEXTURE_WEBP].source;
        });
        return this;
      }
      /** @hidden */
      read(_context) {
        return this;
      }
      /** @hidden */
      write(context) {
        const jsonDoc = context.jsonDoc;
        this.document.getRoot().listTextures().forEach((texture) => {
          if (texture.getMimeType() === "image/webp") {
            const imageIndex = context.imageIndexMap.get(texture);
            (jsonDoc.json.textures || []).forEach((textureDef) => {
              if (textureDef.source === imageIndex) {
                textureDef.extensions = textureDef.extensions || {};
                textureDef.extensions[EXT_TEXTURE_WEBP] = { source: textureDef.source };
                delete textureDef.source;
              }
            });
          }
        });
        return this;
      }
    };
    var NAME$1 = KHR_ACCESSOR_FLOAT16;
    var KHRAccessorFloat16 = class extends _gltf_transform_core.Extension {
      extensionName = NAME$1;
      static EXTENSION_NAME = NAME$1;
      /** @hidden */
      read(_) {
        return this;
      }
      /** @hidden */
      write(_) {
        return this;
      }
    };
    var NAME = KHR_ACCESSOR_FLOAT64;
    var KHRAccessorFloat64 = class extends _gltf_transform_core.Extension {
      extensionName = NAME;
      static EXTENSION_NAME = NAME;
      /** @hidden */
      read(_) {
        return this;
      }
      /** @hidden */
      write(_) {
        return this;
      }
    };
    var decoderModule;
    var COMPONENT_ARRAY;
    var DATA_TYPE;
    function decodeGeometry(decoder, data) {
      const buffer = new decoderModule.DecoderBuffer();
      try {
        buffer.Init(data, data.length);
        if (decoder.GetEncodedGeometryType(buffer) !== decoderModule.TRIANGULAR_MESH) throw new Error(`[${KHR_DRACO_MESH_COMPRESSION}] Unknown geometry type.`);
        const dracoMesh = new decoderModule.Mesh();
        if (!decoder.DecodeBufferToMesh(buffer, dracoMesh).ok() || dracoMesh.ptr === 0) throw new Error(`[${KHR_DRACO_MESH_COMPRESSION}] Decoding failure.`);
        return dracoMesh;
      } finally {
        decoderModule.destroy(buffer);
      }
    }
    function decodeIndex(decoder, mesh) {
      const numIndices = mesh.num_faces() * 3;
      let ptr;
      let indices;
      if (mesh.num_points() <= 65534) {
        const byteLength = numIndices * Uint16Array.BYTES_PER_ELEMENT;
        ptr = decoderModule._malloc(byteLength);
        decoder.GetTrianglesUInt16Array(mesh, byteLength, ptr);
        indices = new Uint16Array(decoderModule.HEAPU16.buffer, ptr, numIndices).slice();
      } else {
        const byteLength = numIndices * Uint32Array.BYTES_PER_ELEMENT;
        ptr = decoderModule._malloc(byteLength);
        decoder.GetTrianglesUInt32Array(mesh, byteLength, ptr);
        indices = new Uint32Array(decoderModule.HEAPU32.buffer, ptr, numIndices).slice();
      }
      decoderModule._free(ptr);
      return indices;
    }
    function decodeAttribute(decoder, mesh, attribute, accessorDef) {
      const dataType = DATA_TYPE[accessorDef.componentType];
      const ArrayCtor = COMPONENT_ARRAY[accessorDef.componentType];
      const numComponents = attribute.num_components();
      const numValues = mesh.num_points() * numComponents;
      const byteLength = numValues * ArrayCtor.BYTES_PER_ELEMENT;
      const ptr = decoderModule._malloc(byteLength);
      decoder.GetAttributeDataArrayForAllPoints(mesh, attribute, dataType, byteLength, ptr);
      const array = new ArrayCtor(decoderModule.HEAPF32.buffer, ptr, numValues).slice();
      decoderModule._free(ptr);
      return array;
    }
    function initDecoderModule(_decoderModule) {
      decoderModule = _decoderModule;
      COMPONENT_ARRAY = {
        [_gltf_transform_core.Accessor.ComponentType.FLOAT]: Float32Array,
        [_gltf_transform_core.Accessor.ComponentType.UNSIGNED_INT]: Uint32Array,
        [_gltf_transform_core.Accessor.ComponentType.UNSIGNED_SHORT]: Uint16Array,
        [_gltf_transform_core.Accessor.ComponentType.UNSIGNED_BYTE]: Uint8Array,
        [_gltf_transform_core.Accessor.ComponentType.SHORT]: Int16Array,
        [_gltf_transform_core.Accessor.ComponentType.BYTE]: Int8Array
      };
      DATA_TYPE = {
        [_gltf_transform_core.Accessor.ComponentType.FLOAT]: decoderModule.DT_FLOAT32,
        [_gltf_transform_core.Accessor.ComponentType.UNSIGNED_INT]: decoderModule.DT_UINT32,
        [_gltf_transform_core.Accessor.ComponentType.UNSIGNED_SHORT]: decoderModule.DT_UINT16,
        [_gltf_transform_core.Accessor.ComponentType.UNSIGNED_BYTE]: decoderModule.DT_UINT8,
        [_gltf_transform_core.Accessor.ComponentType.SHORT]: decoderModule.DT_INT16,
        [_gltf_transform_core.Accessor.ComponentType.BYTE]: decoderModule.DT_INT8
      };
    }
    var encoderModule;
    var EncoderMethod = /* @__PURE__ */ (function(EncoderMethod2) {
      EncoderMethod2[EncoderMethod2["EDGEBREAKER"] = 1] = "EDGEBREAKER";
      EncoderMethod2[EncoderMethod2["SEQUENTIAL"] = 0] = "SEQUENTIAL";
      return EncoderMethod2;
    })({});
    var DEFAULT_QUANTIZATION_BITS = {
      ["POSITION"]: 14,
      ["NORMAL"]: 10,
      ["COLOR"]: 8,
      ["TEX_COORD"]: 12,
      ["GENERIC"]: 12
    };
    var DEFAULT_ENCODER_OPTIONS = {
      decodeSpeed: 5,
      encodeSpeed: 5,
      method: 1,
      quantizationBits: DEFAULT_QUANTIZATION_BITS,
      quantizationVolume: "mesh"
    };
    function initEncoderModule(_encoderModule) {
      encoderModule = _encoderModule;
    }
    function encodeGeometry(prim, _options = DEFAULT_ENCODER_OPTIONS) {
      const options = {
        ...DEFAULT_ENCODER_OPTIONS,
        ..._options
      };
      options.quantizationBits = {
        ...DEFAULT_QUANTIZATION_BITS,
        ..._options.quantizationBits
      };
      const builder = new encoderModule.MeshBuilder();
      const mesh = new encoderModule.Mesh();
      const encoder = new encoderModule.ExpertEncoder(mesh);
      const attributeIDs = {};
      const dracoBuffer = new encoderModule.DracoInt8Array();
      const hasMorphTargets = prim.listTargets().length > 0;
      let hasSparseAttributes = false;
      for (const semantic of prim.listSemantics()) {
        const attribute = prim.getAttribute(semantic);
        if (attribute.getSparse()) {
          hasSparseAttributes = true;
          continue;
        }
        const attributeEnum = getAttributeEnum(semantic);
        const attributeID = addAttribute(builder, attribute.getComponentType(), mesh, encoderModule[attributeEnum], attribute.getCount(), attribute.getElementSize(), attribute.getArray());
        if (attributeID === -1) throw new Error(`Error compressing "${semantic}" attribute.`);
        attributeIDs[semantic] = attributeID;
        if (options.quantizationVolume === "mesh" || semantic !== "POSITION") encoder.SetAttributeQuantization(attributeID, options.quantizationBits[attributeEnum]);
        else if (typeof options.quantizationVolume === "object") {
          const { quantizationVolume } = options;
          const range = Math.max(quantizationVolume.max[0] - quantizationVolume.min[0], quantizationVolume.max[1] - quantizationVolume.min[1], quantizationVolume.max[2] - quantizationVolume.min[2]);
          encoder.SetAttributeExplicitQuantization(attributeID, options.quantizationBits[attributeEnum], attribute.getElementSize(), quantizationVolume.min, range);
        } else throw new Error("Invalid quantization volume state.");
      }
      const indices = prim.getIndices();
      if (!indices) throw new EncodingError("Primitive must have indices.");
      builder.AddFacesToMesh(mesh, indices.getCount() / 3, indices.getArray());
      encoder.SetSpeedOptions(options.encodeSpeed, options.decodeSpeed);
      encoder.SetTrackEncodedProperties(true);
      if (options.method === 0 || hasMorphTargets || hasSparseAttributes) encoder.SetEncodingMethod(encoderModule.MESH_SEQUENTIAL_ENCODING);
      else encoder.SetEncodingMethod(encoderModule.MESH_EDGEBREAKER_ENCODING);
      const byteLength = encoder.EncodeToDracoBuffer(!(hasMorphTargets || hasSparseAttributes), dracoBuffer);
      if (byteLength <= 0) throw new EncodingError("Error applying Draco compression.");
      const data = new Uint8Array(byteLength);
      for (let i = 0; i < byteLength; ++i) data[i] = dracoBuffer.GetValue(i);
      const numVertices = encoder.GetNumberOfEncodedPoints();
      const numIndices = encoder.GetNumberOfEncodedFaces() * 3;
      encoderModule.destroy(dracoBuffer);
      encoderModule.destroy(mesh);
      encoderModule.destroy(builder);
      encoderModule.destroy(encoder);
      return {
        numVertices,
        numIndices,
        data,
        attributeIDs
      };
    }
    function getAttributeEnum(semantic) {
      if (semantic === "POSITION") return "POSITION";
      else if (semantic === "NORMAL") return "NORMAL";
      else if (semantic.startsWith("COLOR_")) return "COLOR";
      else if (semantic.startsWith("TEXCOORD_")) return "TEX_COORD";
      return "GENERIC";
    }
    function addAttribute(builder, componentType, mesh, attribute, count, itemSize, array) {
      switch (componentType) {
        case _gltf_transform_core.Accessor.ComponentType.UNSIGNED_BYTE:
          return builder.AddUInt8Attribute(mesh, attribute, count, itemSize, array);
        case _gltf_transform_core.Accessor.ComponentType.BYTE:
          return builder.AddInt8Attribute(mesh, attribute, count, itemSize, array);
        case _gltf_transform_core.Accessor.ComponentType.UNSIGNED_SHORT:
          return builder.AddUInt16Attribute(mesh, attribute, count, itemSize, array);
        case _gltf_transform_core.Accessor.ComponentType.SHORT:
          return builder.AddInt16Attribute(mesh, attribute, count, itemSize, array);
        case _gltf_transform_core.Accessor.ComponentType.UNSIGNED_INT:
          return builder.AddUInt32Attribute(mesh, attribute, count, itemSize, array);
        case _gltf_transform_core.Accessor.ComponentType.FLOAT:
          return builder.AddFloatAttribute(mesh, attribute, count, itemSize, array);
        default:
          throw new Error(`Unexpected component type, "${componentType}".`);
      }
    }
    var EncodingError = class extends Error {
    };
    var KHRDracoMeshCompression = class extends _gltf_transform_core.Extension {
      extensionName = KHR_DRACO_MESH_COMPRESSION;
      /** @hidden */
      prereadTypes = [_gltf_transform_core.PropertyType.PRIMITIVE];
      /** @hidden */
      prewriteTypes = [_gltf_transform_core.PropertyType.ACCESSOR];
      /** @hidden */
      readDependencies = ["draco3d.decoder"];
      /** @hidden */
      writeDependencies = ["draco3d.encoder"];
      static EXTENSION_NAME = KHR_DRACO_MESH_COMPRESSION;
      /**
      * Compression method. `EncoderMethod.EDGEBREAKER` usually provides a higher compression ratio,
      * while `EncoderMethod.SEQUENTIAL` better preserves original vertex order.
      */
      static EncoderMethod = EncoderMethod;
      _decoderModule = null;
      _encoderModule = null;
      _encoderOptions = {};
      /** @hidden */
      install(key, dependency) {
        if (key === "draco3d.decoder") {
          this._decoderModule = dependency;
          initDecoderModule(this._decoderModule);
        }
        if (key === "draco3d.encoder") {
          this._encoderModule = dependency;
          initEncoderModule(this._encoderModule);
        }
        return this;
      }
      /**
      * Sets Draco compression options. Compression does not take effect until the Document is
      * written with an I/O class.
      *
      * Defaults:
      * ```
      * decodeSpeed?: number = 5;
      * encodeSpeed?: number = 5;
      * method?: EncoderMethod = EncoderMethod.EDGEBREAKER;
      * quantizationBits?: {[ATTRIBUTE_NAME]: bits};
      * quantizationVolume?: 'mesh' | 'scene' | bbox = 'mesh';
      * ```
      */
      setEncoderOptions(options) {
        this._encoderOptions = options;
        return this;
      }
      /** @hidden */
      preread(context) {
        if (!this._decoderModule) throw new Error(`[${KHR_DRACO_MESH_COMPRESSION}] Please install extension dependency, "draco3d.decoder".`);
        const logger = this.document.getLogger();
        const jsonDoc = context.jsonDoc;
        const dracoMeshes = /* @__PURE__ */ new Map();
        try {
          const meshDefs = jsonDoc.json.meshes || [];
          for (const meshDef of meshDefs) for (const primDef of meshDef.primitives) {
            if (!primDef.extensions || !primDef.extensions["KHR_draco_mesh_compression"]) continue;
            const dracoDef = primDef.extensions[KHR_DRACO_MESH_COMPRESSION];
            let [decoder, dracoMesh] = dracoMeshes.get(dracoDef.bufferView) || [];
            if (!dracoMesh || !decoder) {
              const bufferViewDef = jsonDoc.json.bufferViews[dracoDef.bufferView];
              const bufferDef = jsonDoc.json.buffers[bufferViewDef.buffer];
              const resource = bufferDef.uri ? jsonDoc.resources[bufferDef.uri] : jsonDoc.resources[_gltf_transform_core.GLB_BUFFER];
              const byteOffset = bufferViewDef.byteOffset || 0;
              const byteLength = bufferViewDef.byteLength;
              const compressedData = _gltf_transform_core.BufferUtils.toView(resource, byteOffset, byteLength);
              decoder = new this._decoderModule.Decoder();
              dracoMesh = decodeGeometry(decoder, compressedData);
              dracoMeshes.set(dracoDef.bufferView, [decoder, dracoMesh]);
              logger.debug(`[${KHR_DRACO_MESH_COMPRESSION}] Decompressed ${compressedData.byteLength} bytes.`);
            }
            for (const semantic in dracoDef.attributes) {
              const accessorDef = context.jsonDoc.json.accessors[primDef.attributes[semantic]];
              const dracoAttribute = decoder.GetAttributeByUniqueId(dracoMesh, dracoDef.attributes[semantic]);
              const attributeArray = decodeAttribute(decoder, dracoMesh, dracoAttribute, accessorDef);
              context.accessors[primDef.attributes[semantic]].setArray(attributeArray);
            }
            if (primDef.indices !== void 0) context.accessors[primDef.indices].setArray(decodeIndex(decoder, dracoMesh));
          }
        } finally {
          for (const [decoder, dracoMesh] of Array.from(dracoMeshes.values())) {
            this._decoderModule.destroy(decoder);
            this._decoderModule.destroy(dracoMesh);
          }
        }
        return this;
      }
      /** @hidden */
      read(_context) {
        return this;
      }
      /** @hidden */
      prewrite(context, _propertyType) {
        if (!this._encoderModule) throw new Error(`[${KHR_DRACO_MESH_COMPRESSION}] Please install extension dependency, "draco3d.encoder".`);
        const logger = this.document.getLogger();
        logger.debug(`[${KHR_DRACO_MESH_COMPRESSION}] Compression options: ${JSON.stringify(this._encoderOptions)}`);
        const primitiveHashMap = listDracoPrimitives(this.document);
        const primitiveEncodingMap = /* @__PURE__ */ new Map();
        let quantizationVolume = "mesh";
        if (this._encoderOptions.quantizationVolume === "scene") {
          if (this.document.getRoot().listScenes().length !== 1) logger.warn(`[${KHR_DRACO_MESH_COMPRESSION}]: quantizationVolume=scene requires exactly 1 scene.`);
          else quantizationVolume = (0, _gltf_transform_core.getBounds)(this.document.getRoot().listScenes().pop());
        }
        for (const prim of Array.from(primitiveHashMap.keys())) {
          const primHash = primitiveHashMap.get(prim);
          if (!primHash) throw new Error("Unexpected primitive.");
          if (primitiveEncodingMap.has(primHash)) {
            primitiveEncodingMap.set(primHash, primitiveEncodingMap.get(primHash));
            continue;
          }
          const indices = prim.getIndices();
          const accessorDefs = context.jsonDoc.json.accessors;
          let encodedPrim;
          try {
            encodedPrim = encodeGeometry(prim, {
              ...this._encoderOptions,
              quantizationVolume
            });
          } catch (e) {
            if (e instanceof EncodingError) {
              logger.warn(`[${KHR_DRACO_MESH_COMPRESSION}]: ${e.message} Skipping primitive compression.`);
              continue;
            }
            throw e;
          }
          primitiveEncodingMap.set(primHash, encodedPrim);
          const indicesDef = context.createAccessorDef(indices);
          indicesDef.count = encodedPrim.numIndices;
          context.accessorIndexMap.set(indices, accessorDefs.length);
          accessorDefs.push(indicesDef);
          if (encodedPrim.numVertices > 65534 && _gltf_transform_core.Accessor.getComponentSize(indicesDef.componentType) <= 2) indicesDef.componentType = _gltf_transform_core.Accessor.ComponentType.UNSIGNED_INT;
          else if (encodedPrim.numVertices > 254 && _gltf_transform_core.Accessor.getComponentSize(indicesDef.componentType) <= 1) indicesDef.componentType = _gltf_transform_core.Accessor.ComponentType.UNSIGNED_SHORT;
          for (const semantic of prim.listSemantics()) {
            const attribute = prim.getAttribute(semantic);
            if (encodedPrim.attributeIDs[semantic] === void 0) continue;
            const attributeDef = context.createAccessorDef(attribute);
            attributeDef.count = encodedPrim.numVertices;
            context.accessorIndexMap.set(attribute, accessorDefs.length);
            accessorDefs.push(attributeDef);
          }
          const buffer = prim.getAttribute("POSITION").getBuffer() || this.document.getRoot().listBuffers()[0];
          if (!context.otherBufferViews.has(buffer)) context.otherBufferViews.set(buffer, []);
          context.otherBufferViews.get(buffer).push(encodedPrim.data);
        }
        logger.debug(`[${KHR_DRACO_MESH_COMPRESSION}] Compressed ${primitiveHashMap.size} primitives.`);
        context.extensionData[KHR_DRACO_MESH_COMPRESSION] = {
          primitiveHashMap,
          primitiveEncodingMap
        };
        return this;
      }
      /** @hidden */
      write(context) {
        const dracoContext = context.extensionData[KHR_DRACO_MESH_COMPRESSION];
        for (const mesh of this.document.getRoot().listMeshes()) {
          const meshDef = context.jsonDoc.json.meshes[context.meshIndexMap.get(mesh)];
          for (let i = 0; i < mesh.listPrimitives().length; i++) {
            const prim = mesh.listPrimitives()[i];
            const primDef = meshDef.primitives[i];
            const primHash = dracoContext.primitiveHashMap.get(prim);
            if (!primHash) continue;
            const encodedPrim = dracoContext.primitiveEncodingMap.get(primHash);
            if (!encodedPrim) continue;
            primDef.extensions = primDef.extensions || {};
            primDef.extensions[KHR_DRACO_MESH_COMPRESSION] = {
              bufferView: context.otherBufferViewsIndexMap.get(encodedPrim.data),
              attributes: encodedPrim.attributeIDs
            };
          }
        }
        if (!dracoContext.primitiveHashMap.size) {
          const json = context.jsonDoc.json;
          json.extensionsUsed = (json.extensionsUsed || []).filter((name) => name !== KHR_DRACO_MESH_COMPRESSION);
          json.extensionsRequired = (json.extensionsRequired || []).filter((name) => name !== KHR_DRACO_MESH_COMPRESSION);
        }
        return this;
      }
    };
    function listDracoPrimitives(doc) {
      const logger = doc.getLogger();
      const included = /* @__PURE__ */ new Set();
      const excluded = /* @__PURE__ */ new Set();
      let nonIndexed = 0;
      let nonTriangles = 0;
      for (const mesh of doc.getRoot().listMeshes()) for (const prim of mesh.listPrimitives()) if (!prim.getIndices()) {
        excluded.add(prim);
        nonIndexed++;
      } else if (prim.getMode() !== _gltf_transform_core.Primitive.Mode.TRIANGLES) {
        excluded.add(prim);
        nonTriangles++;
      } else included.add(prim);
      if (nonIndexed > 0) logger.warn(`[${KHR_DRACO_MESH_COMPRESSION}] Skipping Draco compression of ${nonIndexed} non-indexed primitives.`);
      if (nonTriangles > 0) logger.warn(`[${KHR_DRACO_MESH_COMPRESSION}] Skipping Draco compression of ${nonTriangles} non-TRIANGLES primitives.`);
      const accessors = doc.getRoot().listAccessors();
      const accessorIndices = /* @__PURE__ */ new Map();
      for (let i = 0; i < accessors.length; i++) accessorIndices.set(accessors[i], i);
      const includedAccessors = /* @__PURE__ */ new Map();
      const includedHashKeys = /* @__PURE__ */ new Set();
      const primToHashKey = /* @__PURE__ */ new Map();
      for (const prim of Array.from(included)) {
        let hashKey = createHashKey(prim, accessorIndices);
        if (includedHashKeys.has(hashKey)) {
          primToHashKey.set(prim, hashKey);
          continue;
        }
        if (includedAccessors.has(prim.getIndices())) {
          const indices = prim.getIndices();
          const dstIndices = indices.clone();
          accessorIndices.set(dstIndices, doc.getRoot().listAccessors().length - 1);
          prim.swap(indices, dstIndices);
        }
        for (const attribute of prim.listAttributes()) if (includedAccessors.has(attribute)) {
          const dstAttribute = attribute.clone();
          accessorIndices.set(dstAttribute, doc.getRoot().listAccessors().length - 1);
          prim.swap(attribute, dstAttribute);
        }
        hashKey = createHashKey(prim, accessorIndices);
        includedHashKeys.add(hashKey);
        primToHashKey.set(prim, hashKey);
        includedAccessors.set(prim.getIndices(), hashKey);
        for (const attribute of prim.listAttributes()) includedAccessors.set(attribute, hashKey);
      }
      for (const accessor of Array.from(includedAccessors.keys())) {
        const parentTypes = new Set(accessor.listParents().map((prop) => prop.propertyType));
        if (parentTypes.size !== 2 || !parentTypes.has(_gltf_transform_core.PropertyType.PRIMITIVE) || !parentTypes.has(_gltf_transform_core.PropertyType.ROOT)) throw new Error(`[${KHR_DRACO_MESH_COMPRESSION}] Compressed accessors must only be used as indices or vertex attributes.`);
      }
      for (const prim of Array.from(included)) {
        const hashKey = primToHashKey.get(prim);
        const indices = prim.getIndices();
        if (includedAccessors.get(indices) !== hashKey || prim.listAttributes().some((attr) => includedAccessors.get(attr) !== hashKey)) throw new Error(`[${KHR_DRACO_MESH_COMPRESSION}] Draco primitives must share all, or no, accessors.`);
      }
      for (const prim of Array.from(excluded)) {
        const indices = prim.getIndices();
        if (includedAccessors.has(indices) || prim.listAttributes().some((attr) => includedAccessors.has(attr))) throw new Error(`[${KHR_DRACO_MESH_COMPRESSION}] Accessor cannot be shared by compressed and uncompressed primitives.`);
      }
      return primToHashKey;
    }
    function createHashKey(prim, indexMap) {
      const hashElements = [];
      const indices = prim.getIndices();
      hashElements.push(indexMap.get(indices));
      for (const attribute of prim.listAttributes()) hashElements.push(indexMap.get(attribute));
      return hashElements.sort().join("|");
    }
    var Light = class Light2 extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = KHR_LIGHTS_PUNCTUAL;
      /**********************************************************************************************
      * CONSTANTS.
      */
      static Type = {
        POINT: "point",
        SPOT: "spot",
        DIRECTIONAL: "directional"
      };
      /**********************************************************************************************
      * INSTANCE.
      */
      init() {
        this.extensionName = KHR_LIGHTS_PUNCTUAL;
        this.propertyType = "Light";
        this.parentTypes = [_gltf_transform_core.PropertyType.NODE];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          color: [
            1,
            1,
            1
          ],
          intensity: 1,
          type: Light2.Type.POINT,
          range: null,
          innerConeAngle: 0,
          outerConeAngle: Math.PI / 4
        });
      }
      /**********************************************************************************************
      * COLOR.
      */
      /** Light color; Linear-sRGB components. */
      getColor() {
        return this.get("color");
      }
      /** Light color; Linear-sRGB components. */
      setColor(color) {
        return this.set("color", color);
      }
      /**********************************************************************************************
      * INTENSITY.
      */
      /**
      * Brightness of light. Units depend on the type of light: point and spot lights use luminous
      * intensity in candela (lm/sr) while directional lights use illuminance in lux (lm/m2).
      */
      getIntensity() {
        return this.get("intensity");
      }
      /**
      * Brightness of light. Units depend on the type of light: point and spot lights use luminous
      * intensity in candela (lm/sr) while directional lights use illuminance in lux (lm/m2).
      */
      setIntensity(intensity) {
        return this.set("intensity", intensity);
      }
      /**********************************************************************************************
      * TYPE.
      */
      /** Type. */
      getType() {
        return this.get("type");
      }
      /** Type. */
      setType(type) {
        return this.set("type", type);
      }
      /**********************************************************************************************
      * RANGE.
      */
      /**
      * Hint defining a distance cutoff at which the light's intensity may be considered to have
      * reached zero. Supported only for point and spot lights. Must be > 0. When undefined, range
      * is assumed to be infinite.
      */
      getRange() {
        return this.get("range");
      }
      /**
      * Hint defining a distance cutoff at which the light's intensity may be considered to have
      * reached zero. Supported only for point and spot lights. Must be > 0. When undefined, range
      * is assumed to be infinite.
      */
      setRange(range) {
        return this.set("range", range);
      }
      /**********************************************************************************************
      * SPOT LIGHT PROPERTIES
      */
      /**
      * Angle, in radians, from centre of spotlight where falloff begins. Must be >= 0 and
      * < outerConeAngle.
      */
      getInnerConeAngle() {
        return this.get("innerConeAngle");
      }
      /**
      * Angle, in radians, from centre of spotlight where falloff begins. Must be >= 0 and
      * < outerConeAngle.
      */
      setInnerConeAngle(angle) {
        return this.set("innerConeAngle", angle);
      }
      /**
      * Angle, in radians, from centre of spotlight where falloff ends. Must be > innerConeAngle and
      * <= PI / 2.0.
      */
      getOuterConeAngle() {
        return this.get("outerConeAngle");
      }
      /**
      * Angle, in radians, from centre of spotlight where falloff ends. Must be > innerConeAngle and
      * <= PI / 2.0.
      */
      setOuterConeAngle(angle) {
        return this.set("outerConeAngle", angle);
      }
    };
    var KHRLightsPunctual = class extends _gltf_transform_core.Extension {
      extensionName = KHR_LIGHTS_PUNCTUAL;
      static EXTENSION_NAME = KHR_LIGHTS_PUNCTUAL;
      /** Creates a new punctual Light property for use on a {@link Node}. */
      createLight(name = "") {
        return new Light(this.document.getGraph(), name);
      }
      /** @hidden */
      read(context) {
        const jsonDoc = context.jsonDoc;
        if (!jsonDoc.json.extensions || !jsonDoc.json.extensions["KHR_lights_punctual"]) return this;
        const lights = (jsonDoc.json.extensions["KHR_lights_punctual"].lights || []).map((lightDef) => {
          const light = this.createLight().setName(lightDef.name || "").setType(lightDef.type);
          if (lightDef.extras) light.setExtras(lightDef.extras);
          if (lightDef.color !== void 0) light.setColor(lightDef.color);
          if (lightDef.intensity !== void 0) light.setIntensity(lightDef.intensity);
          if (lightDef.range !== void 0) light.setRange(lightDef.range);
          if (lightDef.spot?.innerConeAngle !== void 0) light.setInnerConeAngle(lightDef.spot.innerConeAngle);
          if (lightDef.spot?.outerConeAngle !== void 0) light.setOuterConeAngle(lightDef.spot.outerConeAngle);
          return light;
        });
        jsonDoc.json.nodes.forEach((nodeDef, nodeIndex) => {
          if (!nodeDef.extensions || !nodeDef.extensions["KHR_lights_punctual"]) return;
          const lightNodeDef = nodeDef.extensions[KHR_LIGHTS_PUNCTUAL];
          context.nodes[nodeIndex].setExtension(KHR_LIGHTS_PUNCTUAL, lights[lightNodeDef.light]);
        });
        return this;
      }
      /** @hidden */
      write(context) {
        const jsonDoc = context.jsonDoc;
        if (this.properties.size === 0) return this;
        const lightDefs = [];
        const lightIndexMap = /* @__PURE__ */ new Map();
        for (const property of this.properties) {
          const light = property;
          const lightDef = context.createPropertyDef(property);
          lightDef.type = light.getType();
          if (!_gltf_transform_core.MathUtils.eq(light.getColor(), [
            1,
            1,
            1
          ])) lightDef.color = light.getColor();
          if (light.getIntensity() !== 1) lightDef.intensity = light.getIntensity();
          if (light.getRange() != null) lightDef.range = light.getRange();
          if (light.getName()) lightDef.name = light.getName();
          if (light.getType() === Light.Type.SPOT) lightDef.spot = {
            innerConeAngle: light.getInnerConeAngle(),
            outerConeAngle: light.getOuterConeAngle()
          };
          lightDefs.push(lightDef);
          lightIndexMap.set(light, lightDefs.length - 1);
        }
        this.document.getRoot().listNodes().forEach((node) => {
          const light = node.getExtension(KHR_LIGHTS_PUNCTUAL);
          if (light) {
            const nodeIndex = context.nodeIndexMap.get(node);
            const nodeDef = jsonDoc.json.nodes[nodeIndex];
            nodeDef.extensions = nodeDef.extensions || {};
            nodeDef.extensions[KHR_LIGHTS_PUNCTUAL] = { light: lightIndexMap.get(light) };
          }
        });
        jsonDoc.json.extensions = jsonDoc.json.extensions || {};
        jsonDoc.json.extensions[KHR_LIGHTS_PUNCTUAL] = { lights: lightDefs };
        return this;
      }
    };
    var { R: R$7, G: G$7, B: B$5 } = _gltf_transform_core.TextureChannel;
    var Anisotropy = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = KHR_MATERIALS_ANISOTROPY;
      init() {
        this.extensionName = KHR_MATERIALS_ANISOTROPY;
        this.propertyType = "Anisotropy";
        this.parentTypes = [_gltf_transform_core.PropertyType.MATERIAL];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          anisotropyStrength: 0,
          anisotropyRotation: 0,
          anisotropyTexture: null,
          anisotropyTextureInfo: new _gltf_transform_core.TextureInfo(this.graph, "anisotropyTextureInfo")
        });
      }
      /**********************************************************************************************
      * Anisotropy strength.
      */
      /** Anisotropy strength. */
      getAnisotropyStrength() {
        return this.get("anisotropyStrength");
      }
      /** Anisotropy strength. */
      setAnisotropyStrength(strength) {
        return this.set("anisotropyStrength", strength);
      }
      /**********************************************************************************************
      * Anisotropy rotation.
      */
      /** Anisotropy rotation; linear multiplier. */
      getAnisotropyRotation() {
        return this.get("anisotropyRotation");
      }
      /** Anisotropy rotation; linear multiplier. */
      setAnisotropyRotation(rotation) {
        return this.set("anisotropyRotation", rotation);
      }
      /**********************************************************************************************
      * Anisotropy texture.
      */
      /**
      * Anisotropy texture. Red and green channels represent the anisotropy
      * direction in [-1, 1] tangent, bitangent space, to be rotated by
      * anisotropyRotation. The blue channel contains strength as [0, 1] to be
      * multiplied by anisotropyStrength.
      */
      getAnisotropyTexture() {
        return this.getRef("anisotropyTexture");
      }
      /**
      * Settings affecting the material's use of its anisotropy texture. If no
      * texture is attached, {@link TextureInfo} is `null`.
      */
      getAnisotropyTextureInfo() {
        return this.getRef("anisotropyTexture") ? this.getRef("anisotropyTextureInfo") : null;
      }
      /** Anisotropy texture. See {@link Anisotropy.getAnisotropyTexture getAnisotropyTexture}. */
      setAnisotropyTexture(texture) {
        return this.setRef("anisotropyTexture", texture, { channels: R$7 | G$7 | B$5 });
      }
    };
    var KHRMaterialsAnisotropy = class extends _gltf_transform_core.Extension {
      static EXTENSION_NAME = KHR_MATERIALS_ANISOTROPY;
      extensionName = KHR_MATERIALS_ANISOTROPY;
      prereadTypes = [_gltf_transform_core.PropertyType.MESH];
      prewriteTypes = [_gltf_transform_core.PropertyType.MESH];
      /** Creates a new Anisotropy property for use on a {@link Material}. */
      createAnisotropy() {
        return new Anisotropy(this.document.getGraph());
      }
      /** @hidden */
      read(_context) {
        return this;
      }
      /** @hidden */
      write(_context) {
        return this;
      }
      /** @hidden */
      preread(context) {
        const jsonDoc = context.jsonDoc;
        const materialDefs = jsonDoc.json.materials || [];
        const textureDefs = jsonDoc.json.textures || [];
        materialDefs.forEach((materialDef, materialIndex) => {
          if (materialDef.extensions && materialDef.extensions["KHR_materials_anisotropy"]) {
            const anisotropy = this.createAnisotropy();
            context.materials[materialIndex].setExtension(KHR_MATERIALS_ANISOTROPY, anisotropy);
            const anisotropyDef = materialDef.extensions[KHR_MATERIALS_ANISOTROPY];
            if (anisotropyDef.extras) anisotropy.setExtras(anisotropyDef.extras);
            if (anisotropyDef.anisotropyStrength !== void 0) anisotropy.setAnisotropyStrength(anisotropyDef.anisotropyStrength);
            if (anisotropyDef.anisotropyRotation !== void 0) anisotropy.setAnisotropyRotation(anisotropyDef.anisotropyRotation);
            if (anisotropyDef.anisotropyTexture !== void 0) {
              const textureInfoDef = anisotropyDef.anisotropyTexture;
              const texture = context.textures[textureDefs[textureInfoDef.index].source];
              anisotropy.setAnisotropyTexture(texture);
              context.setTextureInfo(anisotropy.getAnisotropyTextureInfo(), textureInfoDef);
            }
          }
        });
        return this;
      }
      /** @hidden */
      prewrite(context) {
        const jsonDoc = context.jsonDoc;
        this.document.getRoot().listMaterials().forEach((material) => {
          const anisotropy = material.getExtension(KHR_MATERIALS_ANISOTROPY);
          if (anisotropy) {
            const materialIndex = context.materialIndexMap.get(material);
            const materialDef = jsonDoc.json.materials[materialIndex];
            const anisotropyDef = context.createPropertyDef(anisotropy);
            materialDef.extensions = materialDef.extensions || {};
            materialDef.extensions[KHR_MATERIALS_ANISOTROPY] = anisotropyDef;
            if (anisotropy.getAnisotropyStrength() > 0) anisotropyDef.anisotropyStrength = anisotropy.getAnisotropyStrength();
            if (anisotropy.getAnisotropyRotation() !== 0) anisotropyDef.anisotropyRotation = anisotropy.getAnisotropyRotation();
            if (anisotropy.getAnisotropyTexture()) {
              const texture = anisotropy.getAnisotropyTexture();
              const textureInfo = anisotropy.getAnisotropyTextureInfo();
              anisotropyDef.anisotropyTexture = context.createTextureInfoDef(texture, textureInfo);
            }
          }
        });
        return this;
      }
    };
    var { R: R$6, G: G$6, B: B$4 } = _gltf_transform_core.TextureChannel;
    var Clearcoat = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = KHR_MATERIALS_CLEARCOAT;
      init() {
        this.extensionName = KHR_MATERIALS_CLEARCOAT;
        this.propertyType = "Clearcoat";
        this.parentTypes = [_gltf_transform_core.PropertyType.MATERIAL];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          clearcoatFactor: 0,
          clearcoatTexture: null,
          clearcoatTextureInfo: new _gltf_transform_core.TextureInfo(this.graph, "clearcoatTextureInfo"),
          clearcoatRoughnessFactor: 0,
          clearcoatRoughnessTexture: null,
          clearcoatRoughnessTextureInfo: new _gltf_transform_core.TextureInfo(this.graph, "clearcoatRoughnessTextureInfo"),
          clearcoatNormalScale: 1,
          clearcoatNormalTexture: null,
          clearcoatNormalTextureInfo: new _gltf_transform_core.TextureInfo(this.graph, "clearcoatNormalTextureInfo")
        });
      }
      /**********************************************************************************************
      * Clearcoat.
      */
      /** Clearcoat; linear multiplier. See {@link Clearcoat.getClearcoatTexture getClearcoatTexture}. */
      getClearcoatFactor() {
        return this.get("clearcoatFactor");
      }
      /** Clearcoat; linear multiplier. See {@link Clearcoat.getClearcoatTexture getClearcoatTexture}. */
      setClearcoatFactor(factor) {
        return this.set("clearcoatFactor", factor);
      }
      /**
      * Clearcoat texture; linear multiplier. The `r` channel of this texture specifies an amount
      * [0-1] of coating over the surface of the material, which may have its own roughness and
      * normal map properties.
      */
      getClearcoatTexture() {
        return this.getRef("clearcoatTexture");
      }
      /**
      * Settings affecting the material's use of its clearcoat texture. If no texture is attached,
      * {@link TextureInfo} is `null`.
      */
      getClearcoatTextureInfo() {
        return this.getRef("clearcoatTexture") ? this.getRef("clearcoatTextureInfo") : null;
      }
      /** Sets clearcoat texture. See {@link Clearcoat.getClearcoatTexture getClearcoatTexture}. */
      setClearcoatTexture(texture) {
        return this.setRef("clearcoatTexture", texture, { channels: R$6 });
      }
      /**********************************************************************************************
      * Clearcoat roughness.
      */
      /**
      * Clearcoat roughness; linear multiplier.
      * See {@link Clearcoat.getClearcoatRoughnessTexture getClearcoatRoughnessTexture}.
      */
      getClearcoatRoughnessFactor() {
        return this.get("clearcoatRoughnessFactor");
      }
      /**
      * Clearcoat roughness; linear multiplier.
      * See {@link Clearcoat.getClearcoatRoughnessTexture getClearcoatRoughnessTexture}.
      */
      setClearcoatRoughnessFactor(factor) {
        return this.set("clearcoatRoughnessFactor", factor);
      }
      /**
      * Clearcoat roughness texture; linear multiplier. The `g` channel of this texture specifies
      * roughness, independent of the base layer's roughness.
      */
      getClearcoatRoughnessTexture() {
        return this.getRef("clearcoatRoughnessTexture");
      }
      /**
      * Settings affecting the material's use of its clearcoat roughness texture. If no texture is
      * attached, {@link TextureInfo} is `null`.
      */
      getClearcoatRoughnessTextureInfo() {
        return this.getRef("clearcoatRoughnessTexture") ? this.getRef("clearcoatRoughnessTextureInfo") : null;
      }
      /**
      * Sets clearcoat roughness texture.
      * See {@link Clearcoat.getClearcoatRoughnessTexture getClearcoatRoughnessTexture}.
      */
      setClearcoatRoughnessTexture(texture) {
        return this.setRef("clearcoatRoughnessTexture", texture, { channels: G$6 });
      }
      /**********************************************************************************************
      * Clearcoat normals.
      */
      /** Clearcoat normal scale. See {@link Clearcoat.getClearcoatNormalTexture getClearcoatNormalTexture}. */
      getClearcoatNormalScale() {
        return this.get("clearcoatNormalScale");
      }
      /** Clearcoat normal scale. See {@link Clearcoat.getClearcoatNormalTexture getClearcoatNormalTexture}. */
      setClearcoatNormalScale(scale) {
        return this.set("clearcoatNormalScale", scale);
      }
      /**
      * Clearcoat normal map. Independent of the material base layer normal map.
      */
      getClearcoatNormalTexture() {
        return this.getRef("clearcoatNormalTexture");
      }
      /**
      * Settings affecting the material's use of its clearcoat normal texture. If no texture is
      * attached, {@link TextureInfo} is `null`.
      */
      getClearcoatNormalTextureInfo() {
        return this.getRef("clearcoatNormalTexture") ? this.getRef("clearcoatNormalTextureInfo") : null;
      }
      /** Sets clearcoat normal texture. See {@link Clearcoat.getClearcoatNormalTexture getClearcoatNormalTexture}. */
      setClearcoatNormalTexture(texture) {
        return this.setRef("clearcoatNormalTexture", texture, { channels: R$6 | G$6 | B$4 });
      }
    };
    var KHRMaterialsClearcoat = class extends _gltf_transform_core.Extension {
      static EXTENSION_NAME = KHR_MATERIALS_CLEARCOAT;
      extensionName = KHR_MATERIALS_CLEARCOAT;
      prereadTypes = [_gltf_transform_core.PropertyType.MESH];
      prewriteTypes = [_gltf_transform_core.PropertyType.MESH];
      /** Creates a new Clearcoat property for use on a {@link Material}. */
      createClearcoat() {
        return new Clearcoat(this.document.getGraph());
      }
      /** @hidden */
      read(_context) {
        return this;
      }
      /** @hidden */
      write(_context) {
        return this;
      }
      /** @hidden */
      preread(context) {
        const jsonDoc = context.jsonDoc;
        const materialDefs = jsonDoc.json.materials || [];
        const textureDefs = jsonDoc.json.textures || [];
        materialDefs.forEach((materialDef, materialIndex) => {
          if (materialDef.extensions && materialDef.extensions["KHR_materials_clearcoat"]) {
            const clearcoat = this.createClearcoat();
            context.materials[materialIndex].setExtension(KHR_MATERIALS_CLEARCOAT, clearcoat);
            const clearcoatDef = materialDef.extensions[KHR_MATERIALS_CLEARCOAT];
            if (clearcoatDef.extras) clearcoat.setExtras(clearcoatDef.extras);
            if (clearcoatDef.clearcoatFactor !== void 0) clearcoat.setClearcoatFactor(clearcoatDef.clearcoatFactor);
            if (clearcoatDef.clearcoatRoughnessFactor !== void 0) clearcoat.setClearcoatRoughnessFactor(clearcoatDef.clearcoatRoughnessFactor);
            if (clearcoatDef.clearcoatTexture !== void 0) {
              const textureInfoDef = clearcoatDef.clearcoatTexture;
              const texture = context.textures[textureDefs[textureInfoDef.index].source];
              clearcoat.setClearcoatTexture(texture);
              context.setTextureInfo(clearcoat.getClearcoatTextureInfo(), textureInfoDef);
            }
            if (clearcoatDef.clearcoatRoughnessTexture !== void 0) {
              const textureInfoDef = clearcoatDef.clearcoatRoughnessTexture;
              const texture = context.textures[textureDefs[textureInfoDef.index].source];
              clearcoat.setClearcoatRoughnessTexture(texture);
              context.setTextureInfo(clearcoat.getClearcoatRoughnessTextureInfo(), textureInfoDef);
            }
            if (clearcoatDef.clearcoatNormalTexture !== void 0) {
              const textureInfoDef = clearcoatDef.clearcoatNormalTexture;
              const texture = context.textures[textureDefs[textureInfoDef.index].source];
              clearcoat.setClearcoatNormalTexture(texture);
              context.setTextureInfo(clearcoat.getClearcoatNormalTextureInfo(), textureInfoDef);
              if (textureInfoDef.scale !== void 0) clearcoat.setClearcoatNormalScale(textureInfoDef.scale);
            }
          }
        });
        return this;
      }
      /** @hidden */
      prewrite(context) {
        const jsonDoc = context.jsonDoc;
        this.document.getRoot().listMaterials().forEach((material) => {
          const clearcoat = material.getExtension(KHR_MATERIALS_CLEARCOAT);
          if (clearcoat) {
            const materialIndex = context.materialIndexMap.get(material);
            const materialDef = jsonDoc.json.materials[materialIndex];
            const clearcoatDef = context.createPropertyDef(clearcoat);
            materialDef.extensions = materialDef.extensions || {};
            materialDef.extensions[KHR_MATERIALS_CLEARCOAT] = clearcoatDef;
            clearcoatDef.clearcoatFactor = clearcoat.getClearcoatFactor();
            clearcoatDef.clearcoatRoughnessFactor = clearcoat.getClearcoatRoughnessFactor();
            if (clearcoat.getClearcoatTexture()) {
              const texture = clearcoat.getClearcoatTexture();
              const textureInfo = clearcoat.getClearcoatTextureInfo();
              clearcoatDef.clearcoatTexture = context.createTextureInfoDef(texture, textureInfo);
            }
            if (clearcoat.getClearcoatRoughnessTexture()) {
              const texture = clearcoat.getClearcoatRoughnessTexture();
              const textureInfo = clearcoat.getClearcoatRoughnessTextureInfo();
              clearcoatDef.clearcoatRoughnessTexture = context.createTextureInfoDef(texture, textureInfo);
            }
            if (clearcoat.getClearcoatNormalTexture()) {
              const texture = clearcoat.getClearcoatNormalTexture();
              const textureInfo = clearcoat.getClearcoatNormalTextureInfo();
              clearcoatDef.clearcoatNormalTexture = context.createTextureInfoDef(texture, textureInfo);
              if (clearcoat.getClearcoatNormalScale() !== 1) clearcoatDef.clearcoatNormalTexture.scale = clearcoat.getClearcoatNormalScale();
            }
          }
        });
        return this;
      }
    };
    var { R: R$5, G: G$5, B: B$3, A: A$3 } = _gltf_transform_core.TextureChannel;
    var DiffuseTransmission = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = KHR_MATERIALS_DIFFUSE_TRANSMISSION;
      init() {
        this.extensionName = KHR_MATERIALS_DIFFUSE_TRANSMISSION;
        this.propertyType = "DiffuseTransmission";
        this.parentTypes = [_gltf_transform_core.PropertyType.MATERIAL];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          diffuseTransmissionFactor: 0,
          diffuseTransmissionTexture: null,
          diffuseTransmissionTextureInfo: new _gltf_transform_core.TextureInfo(this.graph, "diffuseTransmissionTextureInfo"),
          diffuseTransmissionColorFactor: [
            1,
            1,
            1
          ],
          diffuseTransmissionColorTexture: null,
          diffuseTransmissionColorTextureInfo: new _gltf_transform_core.TextureInfo(this.graph, "diffuseTransmissionColorTextureInfo")
        });
      }
      /**********************************************************************************************
      * Diffuse transmission.
      */
      /**
      * Percentage of reflected, non-specularly reflected light that is transmitted through the
      * surface via the Lambertian diffuse transmission, i.e., the strength of the diffuse
      * transmission effect.
      */
      getDiffuseTransmissionFactor() {
        return this.get("diffuseTransmissionFactor");
      }
      /**
      * Percentage of reflected, non-specularly reflected light that is transmitted through the
      * surface via the Lambertian diffuse transmission, i.e., the strength of the diffuse
      * transmission effect.
      */
      setDiffuseTransmissionFactor(factor) {
        return this.set("diffuseTransmissionFactor", factor);
      }
      /**
      * Texture that defines the strength of the diffuse transmission effect, stored in the alpha (A)
      * channel. Will be multiplied by the diffuseTransmissionFactor.
      */
      getDiffuseTransmissionTexture() {
        return this.getRef("diffuseTransmissionTexture");
      }
      /**
      * Settings affecting the material's use of its diffuse transmission texture. If no texture is attached,
      * {@link TextureInfo} is `null`.
      */
      getDiffuseTransmissionTextureInfo() {
        return this.getRef("diffuseTransmissionTexture") ? this.getRef("diffuseTransmissionTextureInfo") : null;
      }
      /**
      * Texture that defines the strength of the diffuse transmission effect, stored in the alpha (A)
      * channel. Will be multiplied by the diffuseTransmissionFactor.
      */
      setDiffuseTransmissionTexture(texture) {
        return this.setRef("diffuseTransmissionTexture", texture, { channels: A$3 });
      }
      /**********************************************************************************************
      * Diffuse transmission color.
      */
      /** Color of the transmitted light; Linear-sRGB components. */
      getDiffuseTransmissionColorFactor() {
        return this.get("diffuseTransmissionColorFactor");
      }
      /** Color of the transmitted light; Linear-sRGB components. */
      setDiffuseTransmissionColorFactor(factor) {
        return this.set("diffuseTransmissionColorFactor", factor);
      }
      /**
      * Texture that defines the color of the transmitted light, stored in the RGB channels and
      * encoded in sRGB. This texture will be multiplied by diffuseTransmissionColorFactor.
      */
      getDiffuseTransmissionColorTexture() {
        return this.getRef("diffuseTransmissionColorTexture");
      }
      /**
      * Settings affecting the material's use of its diffuse transmission color texture. If no
      * texture is attached, {@link TextureInfo} is `null`.
      */
      getDiffuseTransmissionColorTextureInfo() {
        return this.getRef("diffuseTransmissionColorTexture") ? this.getRef("diffuseTransmissionColorTextureInfo") : null;
      }
      /**
      * Texture that defines the color of the transmitted light, stored in the RGB channels and
      * encoded in sRGB. This texture will be multiplied by diffuseTransmissionColorFactor.
      */
      setDiffuseTransmissionColorTexture(texture) {
        return this.setRef("diffuseTransmissionColorTexture", texture, { channels: R$5 | G$5 | B$3 });
      }
    };
    var KHRMaterialsDiffuseTransmission = class extends _gltf_transform_core.Extension {
      extensionName = KHR_MATERIALS_DIFFUSE_TRANSMISSION;
      static EXTENSION_NAME = KHR_MATERIALS_DIFFUSE_TRANSMISSION;
      /** Creates a new DiffuseTransmission property for use on a {@link Material}. */
      createDiffuseTransmission() {
        return new DiffuseTransmission(this.document.getGraph());
      }
      /** @hidden */
      read(context) {
        const jsonDoc = context.jsonDoc;
        const materialDefs = jsonDoc.json.materials || [];
        const textureDefs = jsonDoc.json.textures || [];
        materialDefs.forEach((materialDef, materialIndex) => {
          if (materialDef.extensions && materialDef.extensions["KHR_materials_diffuse_transmission"]) {
            const transmission = this.createDiffuseTransmission();
            context.materials[materialIndex].setExtension(KHR_MATERIALS_DIFFUSE_TRANSMISSION, transmission);
            const transmissionDef = materialDef.extensions[KHR_MATERIALS_DIFFUSE_TRANSMISSION];
            if (transmissionDef.extras) transmission.setExtras(transmissionDef.extras);
            if (transmissionDef.diffuseTransmissionFactor !== void 0) transmission.setDiffuseTransmissionFactor(transmissionDef.diffuseTransmissionFactor);
            if (transmissionDef.diffuseTransmissionColorFactor !== void 0) transmission.setDiffuseTransmissionColorFactor(transmissionDef.diffuseTransmissionColorFactor);
            if (transmissionDef.diffuseTransmissionTexture !== void 0) {
              const textureInfoDef = transmissionDef.diffuseTransmissionTexture;
              const texture = context.textures[textureDefs[textureInfoDef.index].source];
              transmission.setDiffuseTransmissionTexture(texture);
              context.setTextureInfo(transmission.getDiffuseTransmissionTextureInfo(), textureInfoDef);
            }
            if (transmissionDef.diffuseTransmissionColorTexture !== void 0) {
              const textureInfoDef = transmissionDef.diffuseTransmissionColorTexture;
              const texture = context.textures[textureDefs[textureInfoDef.index].source];
              transmission.setDiffuseTransmissionColorTexture(texture);
              context.setTextureInfo(transmission.getDiffuseTransmissionColorTextureInfo(), textureInfoDef);
            }
          }
        });
        return this;
      }
      /** @hidden */
      write(context) {
        const jsonDoc = context.jsonDoc;
        for (const material of this.document.getRoot().listMaterials()) {
          const transmission = material.getExtension(KHR_MATERIALS_DIFFUSE_TRANSMISSION);
          if (!transmission) continue;
          const materialIndex = context.materialIndexMap.get(material);
          const materialDef = jsonDoc.json.materials[materialIndex];
          const transmissionDef = context.createPropertyDef(transmission);
          materialDef.extensions = materialDef.extensions || {};
          materialDef.extensions[KHR_MATERIALS_DIFFUSE_TRANSMISSION] = transmissionDef;
          transmissionDef.diffuseTransmissionFactor = transmission.getDiffuseTransmissionFactor();
          transmissionDef.diffuseTransmissionColorFactor = transmission.getDiffuseTransmissionColorFactor();
          if (transmission.getDiffuseTransmissionTexture()) {
            const texture = transmission.getDiffuseTransmissionTexture();
            const textureInfo = transmission.getDiffuseTransmissionTextureInfo();
            transmissionDef.diffuseTransmissionTexture = context.createTextureInfoDef(texture, textureInfo);
          }
          if (transmission.getDiffuseTransmissionColorTexture()) {
            const texture = transmission.getDiffuseTransmissionColorTexture();
            const textureInfo = transmission.getDiffuseTransmissionColorTextureInfo();
            transmissionDef.diffuseTransmissionColorTexture = context.createTextureInfoDef(texture, textureInfo);
          }
        }
        return this;
      }
    };
    var Dispersion = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = KHR_MATERIALS_DISPERSION;
      init() {
        this.extensionName = KHR_MATERIALS_DISPERSION;
        this.propertyType = "Dispersion";
        this.parentTypes = [_gltf_transform_core.PropertyType.MATERIAL];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), { dispersion: 0 });
      }
      /**********************************************************************************************
      * Dispersion.
      */
      /** Dispersion. */
      getDispersion() {
        return this.get("dispersion");
      }
      /** Dispersion. */
      setDispersion(dispersion) {
        return this.set("dispersion", dispersion);
      }
    };
    var KHRMaterialsDispersion = class extends _gltf_transform_core.Extension {
      static EXTENSION_NAME = KHR_MATERIALS_DISPERSION;
      extensionName = KHR_MATERIALS_DISPERSION;
      prereadTypes = [_gltf_transform_core.PropertyType.MESH];
      prewriteTypes = [_gltf_transform_core.PropertyType.MESH];
      /** Creates a new Dispersion property for use on a {@link Material}. */
      createDispersion() {
        return new Dispersion(this.document.getGraph());
      }
      /** @hidden */
      read(_context) {
        return this;
      }
      /** @hidden */
      write(_context) {
        return this;
      }
      /** @hidden */
      preread(context) {
        (context.jsonDoc.json.materials || []).forEach((materialDef, materialIndex) => {
          if (materialDef.extensions && materialDef.extensions["KHR_materials_dispersion"]) {
            const dispersion = this.createDispersion();
            context.materials[materialIndex].setExtension(KHR_MATERIALS_DISPERSION, dispersion);
            const dispersionDef = materialDef.extensions[KHR_MATERIALS_DISPERSION];
            if (dispersionDef.extras) dispersion.setExtras(dispersionDef.extras);
            if (dispersionDef.dispersion !== void 0) dispersion.setDispersion(dispersionDef.dispersion);
          }
        });
        return this;
      }
      /** @hidden */
      prewrite(context) {
        const jsonDoc = context.jsonDoc;
        this.document.getRoot().listMaterials().forEach((material) => {
          const dispersion = material.getExtension(KHR_MATERIALS_DISPERSION);
          if (dispersion) {
            const materialIndex = context.materialIndexMap.get(material);
            const materialDef = jsonDoc.json.materials[materialIndex];
            const dispersionDef = context.createPropertyDef(dispersion);
            materialDef.extensions = materialDef.extensions || {};
            materialDef.extensions[KHR_MATERIALS_DISPERSION] = dispersionDef;
            dispersionDef.dispersion = dispersion.getDispersion();
          }
        });
        return this;
      }
    };
    var EmissiveStrength = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = KHR_MATERIALS_EMISSIVE_STRENGTH;
      init() {
        this.extensionName = KHR_MATERIALS_EMISSIVE_STRENGTH;
        this.propertyType = "EmissiveStrength";
        this.parentTypes = [_gltf_transform_core.PropertyType.MATERIAL];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), { emissiveStrength: 1 });
      }
      /**********************************************************************************************
      * EmissiveStrength.
      */
      /** EmissiveStrength. */
      getEmissiveStrength() {
        return this.get("emissiveStrength");
      }
      /** EmissiveStrength. */
      setEmissiveStrength(strength) {
        return this.set("emissiveStrength", strength);
      }
    };
    var KHRMaterialsEmissiveStrength = class extends _gltf_transform_core.Extension {
      static EXTENSION_NAME = KHR_MATERIALS_EMISSIVE_STRENGTH;
      extensionName = KHR_MATERIALS_EMISSIVE_STRENGTH;
      prereadTypes = [_gltf_transform_core.PropertyType.MESH];
      prewriteTypes = [_gltf_transform_core.PropertyType.MESH];
      /** Creates a new EmissiveStrength property for use on a {@link Material}. */
      createEmissiveStrength() {
        return new EmissiveStrength(this.document.getGraph());
      }
      /** @hidden */
      read(_context) {
        return this;
      }
      /** @hidden */
      write(_context) {
        return this;
      }
      /** @hidden */
      preread(context) {
        (context.jsonDoc.json.materials || []).forEach((materialDef, materialIndex) => {
          if (materialDef.extensions && materialDef.extensions["KHR_materials_emissive_strength"]) {
            const emissiveStrength = this.createEmissiveStrength();
            context.materials[materialIndex].setExtension(KHR_MATERIALS_EMISSIVE_STRENGTH, emissiveStrength);
            const emissiveStrengthDef = materialDef.extensions[KHR_MATERIALS_EMISSIVE_STRENGTH];
            if (emissiveStrengthDef.extras) emissiveStrength.setExtras(emissiveStrengthDef.extras);
            if (emissiveStrengthDef.emissiveStrength !== void 0) emissiveStrength.setEmissiveStrength(emissiveStrengthDef.emissiveStrength);
          }
        });
        return this;
      }
      /** @hidden */
      prewrite(context) {
        const jsonDoc = context.jsonDoc;
        this.document.getRoot().listMaterials().forEach((material) => {
          const emissiveStrength = material.getExtension(KHR_MATERIALS_EMISSIVE_STRENGTH);
          if (emissiveStrength) {
            const materialIndex = context.materialIndexMap.get(material);
            const materialDef = jsonDoc.json.materials[materialIndex];
            const emissiveStrengthDef = context.createPropertyDef(emissiveStrength);
            materialDef.extensions = materialDef.extensions || {};
            materialDef.extensions[KHR_MATERIALS_EMISSIVE_STRENGTH] = emissiveStrengthDef;
            emissiveStrengthDef.emissiveStrength = emissiveStrength.getEmissiveStrength();
          }
        });
        return this;
      }
    };
    var IOR = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = KHR_MATERIALS_IOR;
      init() {
        this.extensionName = KHR_MATERIALS_IOR;
        this.propertyType = "IOR";
        this.parentTypes = [_gltf_transform_core.PropertyType.MATERIAL];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), { ior: 1.5 });
      }
      /**********************************************************************************************
      * IOR.
      */
      /** IOR. */
      getIOR() {
        return this.get("ior");
      }
      /** IOR. */
      setIOR(ior) {
        return this.set("ior", ior);
      }
    };
    var KHRMaterialsIOR = class extends _gltf_transform_core.Extension {
      static EXTENSION_NAME = KHR_MATERIALS_IOR;
      extensionName = KHR_MATERIALS_IOR;
      prereadTypes = [_gltf_transform_core.PropertyType.MESH];
      prewriteTypes = [_gltf_transform_core.PropertyType.MESH];
      /** Creates a new IOR property for use on a {@link Material}. */
      createIOR() {
        return new IOR(this.document.getGraph());
      }
      /** @hidden */
      read(_context) {
        return this;
      }
      /** @hidden */
      write(_context) {
        return this;
      }
      /** @hidden */
      preread(context) {
        (context.jsonDoc.json.materials || []).forEach((materialDef, materialIndex) => {
          if (materialDef.extensions && materialDef.extensions["KHR_materials_ior"]) {
            const ior = this.createIOR();
            context.materials[materialIndex].setExtension(KHR_MATERIALS_IOR, ior);
            const iorDef = materialDef.extensions[KHR_MATERIALS_IOR];
            if (iorDef.extras) ior.setExtras(iorDef.extras);
            if (iorDef.ior !== void 0) ior.setIOR(iorDef.ior);
          }
        });
        return this;
      }
      /** @hidden */
      prewrite(context) {
        const jsonDoc = context.jsonDoc;
        this.document.getRoot().listMaterials().forEach((material) => {
          const ior = material.getExtension(KHR_MATERIALS_IOR);
          if (ior) {
            const materialIndex = context.materialIndexMap.get(material);
            const materialDef = jsonDoc.json.materials[materialIndex];
            const iorDef = context.createPropertyDef(ior);
            materialDef.extensions = materialDef.extensions || {};
            materialDef.extensions[KHR_MATERIALS_IOR] = iorDef;
            iorDef.ior = ior.getIOR();
          }
        });
        return this;
      }
    };
    var { R: R$4, G: G$4 } = _gltf_transform_core.TextureChannel;
    var Iridescence = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = KHR_MATERIALS_IRIDESCENCE;
      init() {
        this.extensionName = KHR_MATERIALS_IRIDESCENCE;
        this.propertyType = "Iridescence";
        this.parentTypes = [_gltf_transform_core.PropertyType.MATERIAL];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          iridescenceFactor: 0,
          iridescenceTexture: null,
          iridescenceTextureInfo: new _gltf_transform_core.TextureInfo(this.graph, "iridescenceTextureInfo"),
          iridescenceIOR: 1.3,
          iridescenceThicknessMinimum: 100,
          iridescenceThicknessMaximum: 400,
          iridescenceThicknessTexture: null,
          iridescenceThicknessTextureInfo: new _gltf_transform_core.TextureInfo(this.graph, "iridescenceThicknessTextureInfo")
        });
      }
      /**********************************************************************************************
      * Iridescence.
      */
      /** Iridescence; linear multiplier. See {@link Iridescence.getIridescenceTexture getIridescenceTexture}. */
      getIridescenceFactor() {
        return this.get("iridescenceFactor");
      }
      /** Iridescence; linear multiplier. See {@link Iridescence.getIridescenceTexture getIridescenceTexture}. */
      setIridescenceFactor(factor) {
        return this.set("iridescenceFactor", factor);
      }
      /**
      * Iridescence intensity.
      *
      * Only the red (R) channel is used for iridescence intensity, but this texture may optionally
      * be packed with additional data in the other channels.
      */
      getIridescenceTexture() {
        return this.getRef("iridescenceTexture");
      }
      /**
      * Settings affecting the material's use of its iridescence texture. If no texture is attached,
      * {@link TextureInfo} is `null`.
      */
      getIridescenceTextureInfo() {
        return this.getRef("iridescenceTexture") ? this.getRef("iridescenceTextureInfo") : null;
      }
      /** Iridescence intensity. See {@link Iridescence.getIridescenceTexture getIridescenceTexture}. */
      setIridescenceTexture(texture) {
        return this.setRef("iridescenceTexture", texture, { channels: R$4 });
      }
      /**********************************************************************************************
      * Iridescence IOR.
      */
      /** Index of refraction of the dielectric thin-film layer. */
      getIridescenceIOR() {
        return this.get("iridescenceIOR");
      }
      /** Index of refraction of the dielectric thin-film layer. */
      setIridescenceIOR(ior) {
        return this.set("iridescenceIOR", ior);
      }
      /**********************************************************************************************
      * Iridescence thickness.
      */
      /** Minimum thickness of the thin-film layer, in nanometers (nm). */
      getIridescenceThicknessMinimum() {
        return this.get("iridescenceThicknessMinimum");
      }
      /** Minimum thickness of the thin-film layer, in nanometers (nm). */
      setIridescenceThicknessMinimum(thickness) {
        return this.set("iridescenceThicknessMinimum", thickness);
      }
      /** Maximum thickness of the thin-film layer, in nanometers (nm). */
      getIridescenceThicknessMaximum() {
        return this.get("iridescenceThicknessMaximum");
      }
      /** Maximum thickness of the thin-film layer, in nanometers (nm). */
      setIridescenceThicknessMaximum(thickness) {
        return this.set("iridescenceThicknessMaximum", thickness);
      }
      /**
      * The green channel of this texture defines the thickness of the
      * thin-film layer by blending between the minimum and maximum thickness.
      */
      getIridescenceThicknessTexture() {
        return this.getRef("iridescenceThicknessTexture");
      }
      /**
      * Settings affecting the material's use of its iridescence thickness texture.
      * If no texture is attached, {@link TextureInfo} is `null`.
      */
      getIridescenceThicknessTextureInfo() {
        return this.getRef("iridescenceThicknessTexture") ? this.getRef("iridescenceThicknessTextureInfo") : null;
      }
      /**
      * Sets iridescence thickness texture.
      * See {@link Iridescence.getIridescenceThicknessTexture getIridescenceThicknessTexture}.
      */
      setIridescenceThicknessTexture(texture) {
        return this.setRef("iridescenceThicknessTexture", texture, { channels: G$4 });
      }
    };
    var KHRMaterialsIridescence = class extends _gltf_transform_core.Extension {
      static EXTENSION_NAME = KHR_MATERIALS_IRIDESCENCE;
      extensionName = KHR_MATERIALS_IRIDESCENCE;
      prereadTypes = [_gltf_transform_core.PropertyType.MESH];
      prewriteTypes = [_gltf_transform_core.PropertyType.MESH];
      /** Creates a new Iridescence property for use on a {@link Material}. */
      createIridescence() {
        return new Iridescence(this.document.getGraph());
      }
      /** @hidden */
      read(_context) {
        return this;
      }
      /** @hidden */
      write(_context) {
        return this;
      }
      /** @hidden */
      preread(context) {
        const jsonDoc = context.jsonDoc;
        const materialDefs = jsonDoc.json.materials || [];
        const textureDefs = jsonDoc.json.textures || [];
        materialDefs.forEach((materialDef, materialIndex) => {
          if (materialDef.extensions && materialDef.extensions["KHR_materials_iridescence"]) {
            const iridescence = this.createIridescence();
            context.materials[materialIndex].setExtension(KHR_MATERIALS_IRIDESCENCE, iridescence);
            const iridescenceDef = materialDef.extensions[KHR_MATERIALS_IRIDESCENCE];
            if (iridescenceDef.extras) iridescence.setExtras(iridescenceDef.extras);
            if (iridescenceDef.iridescenceFactor !== void 0) iridescence.setIridescenceFactor(iridescenceDef.iridescenceFactor);
            if (iridescenceDef.iridescenceIor !== void 0) iridescence.setIridescenceIOR(iridescenceDef.iridescenceIor);
            if (iridescenceDef.iridescenceThicknessMinimum !== void 0) iridescence.setIridescenceThicknessMinimum(iridescenceDef.iridescenceThicknessMinimum);
            if (iridescenceDef.iridescenceThicknessMaximum !== void 0) iridescence.setIridescenceThicknessMaximum(iridescenceDef.iridescenceThicknessMaximum);
            if (iridescenceDef.iridescenceTexture !== void 0) {
              const textureInfoDef = iridescenceDef.iridescenceTexture;
              const texture = context.textures[textureDefs[textureInfoDef.index].source];
              iridescence.setIridescenceTexture(texture);
              context.setTextureInfo(iridescence.getIridescenceTextureInfo(), textureInfoDef);
            }
            if (iridescenceDef.iridescenceThicknessTexture !== void 0) {
              const textureInfoDef = iridescenceDef.iridescenceThicknessTexture;
              const texture = context.textures[textureDefs[textureInfoDef.index].source];
              iridescence.setIridescenceThicknessTexture(texture);
              context.setTextureInfo(iridescence.getIridescenceThicknessTextureInfo(), textureInfoDef);
            }
          }
        });
        return this;
      }
      /** @hidden */
      prewrite(context) {
        const jsonDoc = context.jsonDoc;
        this.document.getRoot().listMaterials().forEach((material) => {
          const iridescence = material.getExtension(KHR_MATERIALS_IRIDESCENCE);
          if (iridescence) {
            const materialIndex = context.materialIndexMap.get(material);
            const materialDef = jsonDoc.json.materials[materialIndex];
            const iridescenceDef = context.createPropertyDef(iridescence);
            materialDef.extensions = materialDef.extensions || {};
            materialDef.extensions[KHR_MATERIALS_IRIDESCENCE] = iridescenceDef;
            if (iridescence.getIridescenceFactor() > 0) iridescenceDef.iridescenceFactor = iridescence.getIridescenceFactor();
            if (iridescence.getIridescenceIOR() !== 1.3) iridescenceDef.iridescenceIor = iridescence.getIridescenceIOR();
            if (iridescence.getIridescenceThicknessMinimum() !== 100) iridescenceDef.iridescenceThicknessMinimum = iridescence.getIridescenceThicknessMinimum();
            if (iridescence.getIridescenceThicknessMaximum() !== 400) iridescenceDef.iridescenceThicknessMaximum = iridescence.getIridescenceThicknessMaximum();
            if (iridescence.getIridescenceTexture()) {
              const texture = iridescence.getIridescenceTexture();
              const textureInfo = iridescence.getIridescenceTextureInfo();
              iridescenceDef.iridescenceTexture = context.createTextureInfoDef(texture, textureInfo);
            }
            if (iridescence.getIridescenceThicknessTexture()) {
              const texture = iridescence.getIridescenceThicknessTexture();
              const textureInfo = iridescence.getIridescenceThicknessTextureInfo();
              iridescenceDef.iridescenceThicknessTexture = context.createTextureInfoDef(texture, textureInfo);
            }
          }
        });
        return this;
      }
    };
    var { R: R$3, G: G$3, B: B$2, A: A$2 } = _gltf_transform_core.TextureChannel;
    var PBRSpecularGlossiness = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = KHR_MATERIALS_PBR_SPECULAR_GLOSSINESS;
      init() {
        this.extensionName = KHR_MATERIALS_PBR_SPECULAR_GLOSSINESS;
        this.propertyType = "PBRSpecularGlossiness";
        this.parentTypes = [_gltf_transform_core.PropertyType.MATERIAL];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          diffuseFactor: [
            1,
            1,
            1,
            1
          ],
          diffuseTexture: null,
          diffuseTextureInfo: new _gltf_transform_core.TextureInfo(this.graph, "diffuseTextureInfo"),
          specularFactor: [
            1,
            1,
            1
          ],
          glossinessFactor: 1,
          specularGlossinessTexture: null,
          specularGlossinessTextureInfo: new _gltf_transform_core.TextureInfo(this.graph, "specularGlossinessTextureInfo")
        });
      }
      /**********************************************************************************************
      * Diffuse.
      */
      /** Diffuse; Linear-sRGB components. See {@link PBRSpecularGlossiness.getDiffuseTexture getDiffuseTexture}. */
      getDiffuseFactor() {
        return this.get("diffuseFactor");
      }
      /** Diffuse; Linear-sRGB components. See {@link PBRSpecularGlossiness.getDiffuseTexture getDiffuseTexture}. */
      setDiffuseFactor(factor) {
        return this.set("diffuseFactor", factor);
      }
      /**
      * Diffuse texture; sRGB. Alternative to baseColorTexture, used within the
      * spec/gloss PBR workflow.
      */
      getDiffuseTexture() {
        return this.getRef("diffuseTexture");
      }
      /**
      * Settings affecting the material's use of its diffuse texture. If no texture is attached,
      * {@link TextureInfo} is `null`.
      */
      getDiffuseTextureInfo() {
        return this.getRef("diffuseTexture") ? this.getRef("diffuseTextureInfo") : null;
      }
      /** Sets diffuse texture. See {@link PBRSpecularGlossiness.getDiffuseTexture getDiffuseTexture}. */
      setDiffuseTexture(texture) {
        return this.setRef("diffuseTexture", texture, {
          channels: R$3 | G$3 | B$2 | A$2,
          isColor: true
        });
      }
      /**********************************************************************************************
      * Specular.
      */
      /** Specular; linear multiplier. */
      getSpecularFactor() {
        return this.get("specularFactor");
      }
      /** Specular; linear multiplier. */
      setSpecularFactor(factor) {
        return this.set("specularFactor", factor);
      }
      /**********************************************************************************************
      * Glossiness.
      */
      /** Glossiness; linear multiplier. */
      getGlossinessFactor() {
        return this.get("glossinessFactor");
      }
      /** Glossiness; linear multiplier. */
      setGlossinessFactor(factor) {
        return this.set("glossinessFactor", factor);
      }
      /**********************************************************************************************
      * Specular/Glossiness.
      */
      /** Spec/gloss texture; linear multiplier. */
      getSpecularGlossinessTexture() {
        return this.getRef("specularGlossinessTexture");
      }
      /**
      * Settings affecting the material's use of its spec/gloss texture. If no texture is attached,
      * {@link TextureInfo} is `null`.
      */
      getSpecularGlossinessTextureInfo() {
        return this.getRef("specularGlossinessTexture") ? this.getRef("specularGlossinessTextureInfo") : null;
      }
      /** Spec/gloss texture; linear multiplier. */
      setSpecularGlossinessTexture(texture) {
        return this.setRef("specularGlossinessTexture", texture, { channels: R$3 | G$3 | B$2 | A$2 });
      }
    };
    var KHRMaterialsPBRSpecularGlossiness = class extends _gltf_transform_core.Extension {
      static EXTENSION_NAME = KHR_MATERIALS_PBR_SPECULAR_GLOSSINESS;
      extensionName = KHR_MATERIALS_PBR_SPECULAR_GLOSSINESS;
      prereadTypes = [_gltf_transform_core.PropertyType.MESH];
      prewriteTypes = [_gltf_transform_core.PropertyType.MESH];
      /** Creates a new PBRSpecularGlossiness property for use on a {@link Material}. */
      createPBRSpecularGlossiness() {
        return new PBRSpecularGlossiness(this.document.getGraph());
      }
      /** @hidden */
      read(_context) {
        return this;
      }
      /** @hidden */
      write(_context) {
        return this;
      }
      /** @hidden */
      preread(context) {
        const jsonDoc = context.jsonDoc;
        const materialDefs = jsonDoc.json.materials || [];
        const textureDefs = jsonDoc.json.textures || [];
        materialDefs.forEach((materialDef, materialIndex) => {
          if (materialDef.extensions && materialDef.extensions["KHR_materials_pbrSpecularGlossiness"]) {
            const specGloss = this.createPBRSpecularGlossiness();
            context.materials[materialIndex].setExtension(KHR_MATERIALS_PBR_SPECULAR_GLOSSINESS, specGloss);
            const specGlossDef = materialDef.extensions[KHR_MATERIALS_PBR_SPECULAR_GLOSSINESS];
            if (specGlossDef.extras) specGloss.setExtras(specGlossDef.extras);
            if (specGlossDef.diffuseFactor !== void 0) specGloss.setDiffuseFactor(specGlossDef.diffuseFactor);
            if (specGlossDef.specularFactor !== void 0) specGloss.setSpecularFactor(specGlossDef.specularFactor);
            if (specGlossDef.glossinessFactor !== void 0) specGloss.setGlossinessFactor(specGlossDef.glossinessFactor);
            if (specGlossDef.diffuseTexture !== void 0) {
              const textureInfoDef = specGlossDef.diffuseTexture;
              const texture = context.textures[textureDefs[textureInfoDef.index].source];
              specGloss.setDiffuseTexture(texture);
              context.setTextureInfo(specGloss.getDiffuseTextureInfo(), textureInfoDef);
            }
            if (specGlossDef.specularGlossinessTexture !== void 0) {
              const textureInfoDef = specGlossDef.specularGlossinessTexture;
              const texture = context.textures[textureDefs[textureInfoDef.index].source];
              specGloss.setSpecularGlossinessTexture(texture);
              context.setTextureInfo(specGloss.getSpecularGlossinessTextureInfo(), textureInfoDef);
            }
          }
        });
        return this;
      }
      /** @hidden */
      prewrite(context) {
        const jsonDoc = context.jsonDoc;
        this.document.getRoot().listMaterials().forEach((material) => {
          const specGloss = material.getExtension(KHR_MATERIALS_PBR_SPECULAR_GLOSSINESS);
          if (specGloss) {
            const materialIndex = context.materialIndexMap.get(material);
            const materialDef = jsonDoc.json.materials[materialIndex];
            const specGlossDef = context.createPropertyDef(specGloss);
            materialDef.extensions = materialDef.extensions || {};
            materialDef.extensions[KHR_MATERIALS_PBR_SPECULAR_GLOSSINESS] = specGlossDef;
            specGlossDef.diffuseFactor = specGloss.getDiffuseFactor();
            specGlossDef.specularFactor = specGloss.getSpecularFactor();
            specGlossDef.glossinessFactor = specGloss.getGlossinessFactor();
            if (specGloss.getDiffuseTexture()) {
              const texture = specGloss.getDiffuseTexture();
              const textureInfo = specGloss.getDiffuseTextureInfo();
              specGlossDef.diffuseTexture = context.createTextureInfoDef(texture, textureInfo);
            }
            if (specGloss.getSpecularGlossinessTexture()) {
              const texture = specGloss.getSpecularGlossinessTexture();
              const textureInfo = specGloss.getSpecularGlossinessTextureInfo();
              specGlossDef.specularGlossinessTexture = context.createTextureInfoDef(texture, textureInfo);
            }
          }
        });
        return this;
      }
    };
    var { R: R$2, G: G$2, B: B$1, A: A$1 } = _gltf_transform_core.TextureChannel;
    var Sheen = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = KHR_MATERIALS_SHEEN;
      init() {
        this.extensionName = KHR_MATERIALS_SHEEN;
        this.propertyType = "Sheen";
        this.parentTypes = [_gltf_transform_core.PropertyType.MATERIAL];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          sheenColorFactor: [
            0,
            0,
            0
          ],
          sheenColorTexture: null,
          sheenColorTextureInfo: new _gltf_transform_core.TextureInfo(this.graph, "sheenColorTextureInfo"),
          sheenRoughnessFactor: 0,
          sheenRoughnessTexture: null,
          sheenRoughnessTextureInfo: new _gltf_transform_core.TextureInfo(this.graph, "sheenRoughnessTextureInfo")
        });
      }
      /**********************************************************************************************
      * Sheen color.
      */
      /** Sheen; linear multiplier. */
      getSheenColorFactor() {
        return this.get("sheenColorFactor");
      }
      /** Sheen; linear multiplier. */
      setSheenColorFactor(factor) {
        return this.set("sheenColorFactor", factor);
      }
      /**
      * Sheen color texture, in sRGB colorspace.
      */
      getSheenColorTexture() {
        return this.getRef("sheenColorTexture");
      }
      /**
      * Settings affecting the material's use of its sheen color texture. If no texture is attached,
      * {@link TextureInfo} is `null`.
      */
      getSheenColorTextureInfo() {
        return this.getRef("sheenColorTexture") ? this.getRef("sheenColorTextureInfo") : null;
      }
      /** Sets sheen color texture. See {@link Sheen.getSheenColorTexture getSheenColorTexture}. */
      setSheenColorTexture(texture) {
        return this.setRef("sheenColorTexture", texture, {
          channels: R$2 | G$2 | B$1,
          isColor: true
        });
      }
      /**********************************************************************************************
      * Sheen roughness.
      */
      /** Sheen roughness; linear multiplier. See {@link Sheen.getSheenRoughnessTexture getSheenRoughnessTexture}. */
      getSheenRoughnessFactor() {
        return this.get("sheenRoughnessFactor");
      }
      /** Sheen roughness; linear multiplier. See {@link Sheen.getSheenRoughnessTexture getSheenRoughnessTexture}. */
      setSheenRoughnessFactor(factor) {
        return this.set("sheenRoughnessFactor", factor);
      }
      /**
      * Sheen roughness texture; linear multiplier. The `a` channel of this texture specifies
      * roughness, independent of the base layer's roughness.
      */
      getSheenRoughnessTexture() {
        return this.getRef("sheenRoughnessTexture");
      }
      /**
      * Settings affecting the material's use of its sheen roughness texture. If no texture is
      * attached, {@link TextureInfo} is `null`.
      */
      getSheenRoughnessTextureInfo() {
        return this.getRef("sheenRoughnessTexture") ? this.getRef("sheenRoughnessTextureInfo") : null;
      }
      /**
      * Sets sheen roughness texture.  The `a` channel of this texture specifies
      * roughness, independent of the base layer's roughness.
      */
      setSheenRoughnessTexture(texture) {
        return this.setRef("sheenRoughnessTexture", texture, { channels: A$1 });
      }
    };
    var KHRMaterialsSheen = class extends _gltf_transform_core.Extension {
      static EXTENSION_NAME = KHR_MATERIALS_SHEEN;
      extensionName = KHR_MATERIALS_SHEEN;
      prereadTypes = [_gltf_transform_core.PropertyType.MESH];
      prewriteTypes = [_gltf_transform_core.PropertyType.MESH];
      /** Creates a new Sheen property for use on a {@link Material}. */
      createSheen() {
        return new Sheen(this.document.getGraph());
      }
      /** @hidden */
      read(_context) {
        return this;
      }
      /** @hidden */
      write(_context) {
        return this;
      }
      /** @hidden */
      preread(context) {
        const jsonDoc = context.jsonDoc;
        const materialDefs = jsonDoc.json.materials || [];
        const textureDefs = jsonDoc.json.textures || [];
        materialDefs.forEach((materialDef, materialIndex) => {
          if (materialDef.extensions && materialDef.extensions["KHR_materials_sheen"]) {
            const sheen = this.createSheen();
            context.materials[materialIndex].setExtension(KHR_MATERIALS_SHEEN, sheen);
            const sheenDef = materialDef.extensions[KHR_MATERIALS_SHEEN];
            if (sheenDef.extras) sheen.setExtras(sheenDef.extras);
            if (sheenDef.sheenColorFactor !== void 0) sheen.setSheenColorFactor(sheenDef.sheenColorFactor);
            if (sheenDef.sheenRoughnessFactor !== void 0) sheen.setSheenRoughnessFactor(sheenDef.sheenRoughnessFactor);
            if (sheenDef.sheenColorTexture !== void 0) {
              const textureInfoDef = sheenDef.sheenColorTexture;
              const texture = context.textures[textureDefs[textureInfoDef.index].source];
              sheen.setSheenColorTexture(texture);
              context.setTextureInfo(sheen.getSheenColorTextureInfo(), textureInfoDef);
            }
            if (sheenDef.sheenRoughnessTexture !== void 0) {
              const textureInfoDef = sheenDef.sheenRoughnessTexture;
              const texture = context.textures[textureDefs[textureInfoDef.index].source];
              sheen.setSheenRoughnessTexture(texture);
              context.setTextureInfo(sheen.getSheenRoughnessTextureInfo(), textureInfoDef);
            }
          }
        });
        return this;
      }
      /** @hidden */
      prewrite(context) {
        const jsonDoc = context.jsonDoc;
        this.document.getRoot().listMaterials().forEach((material) => {
          const sheen = material.getExtension(KHR_MATERIALS_SHEEN);
          if (sheen) {
            const materialIndex = context.materialIndexMap.get(material);
            const materialDef = jsonDoc.json.materials[materialIndex];
            const sheenDef = context.createPropertyDef(sheen);
            materialDef.extensions = materialDef.extensions || {};
            materialDef.extensions[KHR_MATERIALS_SHEEN] = sheenDef;
            sheenDef.sheenColorFactor = sheen.getSheenColorFactor();
            sheenDef.sheenRoughnessFactor = sheen.getSheenRoughnessFactor();
            if (sheen.getSheenColorTexture()) {
              const texture = sheen.getSheenColorTexture();
              const textureInfo = sheen.getSheenColorTextureInfo();
              sheenDef.sheenColorTexture = context.createTextureInfoDef(texture, textureInfo);
            }
            if (sheen.getSheenRoughnessTexture()) {
              const texture = sheen.getSheenRoughnessTexture();
              const textureInfo = sheen.getSheenRoughnessTextureInfo();
              sheenDef.sheenRoughnessTexture = context.createTextureInfoDef(texture, textureInfo);
            }
          }
        });
        return this;
      }
    };
    var { R: R$1, G: G$1, B, A } = _gltf_transform_core.TextureChannel;
    var Specular = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = KHR_MATERIALS_SPECULAR;
      init() {
        this.extensionName = KHR_MATERIALS_SPECULAR;
        this.propertyType = "Specular";
        this.parentTypes = [_gltf_transform_core.PropertyType.MATERIAL];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          specularFactor: 1,
          specularTexture: null,
          specularTextureInfo: new _gltf_transform_core.TextureInfo(this.graph, "specularTextureInfo"),
          specularColorFactor: [
            1,
            1,
            1
          ],
          specularColorTexture: null,
          specularColorTextureInfo: new _gltf_transform_core.TextureInfo(this.graph, "specularColorTextureInfo")
        });
      }
      /**********************************************************************************************
      * Specular.
      */
      /** Specular; linear multiplier. See {@link Specular.getSpecularTexture getSpecularTexture}. */
      getSpecularFactor() {
        return this.get("specularFactor");
      }
      /** Specular; linear multiplier. See {@link Specular.getSpecularTexture getSpecularTexture}. */
      setSpecularFactor(factor) {
        return this.set("specularFactor", factor);
      }
      /** Specular color; Linear-sRGB components. See {@link Specular.getSpecularTexture getSpecularTexture}. */
      getSpecularColorFactor() {
        return this.get("specularColorFactor");
      }
      /** Specular color; Linear-sRGB components. See {@link Specular.getSpecularTexture getSpecularTexture}. */
      setSpecularColorFactor(factor) {
        return this.set("specularColorFactor", factor);
      }
      /**
      * Specular texture; linear multiplier. Configures the strength of the specular reflection in
      * the dielectric BRDF. A value of zero disables the specular reflection, resulting in a pure
      * diffuse material.
      *
      * Only the alpha (A) channel is used for specular strength, but this texture may optionally
      * be packed with specular color (RGB) into a single texture.
      */
      getSpecularTexture() {
        return this.getRef("specularTexture");
      }
      /**
      * Settings affecting the material's use of its specular texture. If no texture is attached,
      * {@link TextureInfo} is `null`.
      */
      getSpecularTextureInfo() {
        return this.getRef("specularTexture") ? this.getRef("specularTextureInfo") : null;
      }
      /** Sets specular texture. See {@link Specular.getSpecularTexture getSpecularTexture}. */
      setSpecularTexture(texture) {
        return this.setRef("specularTexture", texture, { channels: A });
      }
      /**
      * Specular color texture; linear multiplier. Defines the F0 color of the specular reflection
      * (RGB channels, encoded in sRGB) in the the dielectric BRDF.
      *
      * Only RGB channels are used here, but this texture may optionally be packed with a specular
      * factor (A) into a single texture.
      */
      getSpecularColorTexture() {
        return this.getRef("specularColorTexture");
      }
      /**
      * Settings affecting the material's use of its specular color texture. If no texture is
      * attached, {@link TextureInfo} is `null`.
      */
      getSpecularColorTextureInfo() {
        return this.getRef("specularColorTexture") ? this.getRef("specularColorTextureInfo") : null;
      }
      /** Sets specular color texture. See {@link Specular.getSpecularColorTexture getSpecularColorTexture}. */
      setSpecularColorTexture(texture) {
        return this.setRef("specularColorTexture", texture, {
          channels: R$1 | G$1 | B,
          isColor: true
        });
      }
    };
    var KHRMaterialsSpecular = class extends _gltf_transform_core.Extension {
      static EXTENSION_NAME = KHR_MATERIALS_SPECULAR;
      extensionName = KHR_MATERIALS_SPECULAR;
      prereadTypes = [_gltf_transform_core.PropertyType.MESH];
      prewriteTypes = [_gltf_transform_core.PropertyType.MESH];
      /** Creates a new Specular property for use on a {@link Material}. */
      createSpecular() {
        return new Specular(this.document.getGraph());
      }
      /** @hidden */
      read(_context) {
        return this;
      }
      /** @hidden */
      write(_context) {
        return this;
      }
      /** @hidden */
      preread(context) {
        const jsonDoc = context.jsonDoc;
        const materialDefs = jsonDoc.json.materials || [];
        const textureDefs = jsonDoc.json.textures || [];
        materialDefs.forEach((materialDef, materialIndex) => {
          if (materialDef.extensions && materialDef.extensions["KHR_materials_specular"]) {
            const specular = this.createSpecular();
            context.materials[materialIndex].setExtension(KHR_MATERIALS_SPECULAR, specular);
            const specularDef = materialDef.extensions[KHR_MATERIALS_SPECULAR];
            if (specularDef.extras) specular.setExtras(specularDef.extras);
            if (specularDef.specularFactor !== void 0) specular.setSpecularFactor(specularDef.specularFactor);
            if (specularDef.specularColorFactor !== void 0) specular.setSpecularColorFactor(specularDef.specularColorFactor);
            if (specularDef.specularTexture !== void 0) {
              const textureInfoDef = specularDef.specularTexture;
              const texture = context.textures[textureDefs[textureInfoDef.index].source];
              specular.setSpecularTexture(texture);
              context.setTextureInfo(specular.getSpecularTextureInfo(), textureInfoDef);
            }
            if (specularDef.specularColorTexture !== void 0) {
              const textureInfoDef = specularDef.specularColorTexture;
              const texture = context.textures[textureDefs[textureInfoDef.index].source];
              specular.setSpecularColorTexture(texture);
              context.setTextureInfo(specular.getSpecularColorTextureInfo(), textureInfoDef);
            }
          }
        });
        return this;
      }
      /** @hidden */
      prewrite(context) {
        const jsonDoc = context.jsonDoc;
        this.document.getRoot().listMaterials().forEach((material) => {
          const specular = material.getExtension(KHR_MATERIALS_SPECULAR);
          if (specular) {
            const materialIndex = context.materialIndexMap.get(material);
            const materialDef = jsonDoc.json.materials[materialIndex];
            const specularDef = context.createPropertyDef(specular);
            materialDef.extensions = materialDef.extensions || {};
            materialDef.extensions[KHR_MATERIALS_SPECULAR] = specularDef;
            if (specular.getSpecularFactor() !== 1) specularDef.specularFactor = specular.getSpecularFactor();
            if (!_gltf_transform_core.MathUtils.eq(specular.getSpecularColorFactor(), [
              1,
              1,
              1
            ])) specularDef.specularColorFactor = specular.getSpecularColorFactor();
            if (specular.getSpecularTexture()) {
              const texture = specular.getSpecularTexture();
              const textureInfo = specular.getSpecularTextureInfo();
              specularDef.specularTexture = context.createTextureInfoDef(texture, textureInfo);
            }
            if (specular.getSpecularColorTexture()) {
              const texture = specular.getSpecularColorTexture();
              const textureInfo = specular.getSpecularColorTextureInfo();
              specularDef.specularColorTexture = context.createTextureInfoDef(texture, textureInfo);
            }
          }
        });
        return this;
      }
    };
    var { R } = _gltf_transform_core.TextureChannel;
    var Transmission = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = KHR_MATERIALS_TRANSMISSION;
      init() {
        this.extensionName = KHR_MATERIALS_TRANSMISSION;
        this.propertyType = "Transmission";
        this.parentTypes = [_gltf_transform_core.PropertyType.MATERIAL];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          transmissionFactor: 0,
          transmissionTexture: null,
          transmissionTextureInfo: new _gltf_transform_core.TextureInfo(this.graph, "transmissionTextureInfo")
        });
      }
      /**********************************************************************************************
      * Transmission.
      */
      /** Transmission; linear multiplier. See {@link Transmission.getTransmissionTexture getTransmissionTexture}. */
      getTransmissionFactor() {
        return this.get("transmissionFactor");
      }
      /** Transmission; linear multiplier. See {@link Transmission.getTransmissionTexture getTransmissionTexture}. */
      setTransmissionFactor(factor) {
        return this.set("transmissionFactor", factor);
      }
      /**
      * Transmission texture; linear multiplier. The `r` channel of this texture specifies
      * transmission [0-1] of the material's surface. By default this is a thin transparency
      * effect, but volume effects (refraction, subsurface scattering) may be introduced with the
      * addition of the `KHR_materials_volume` extension.
      */
      getTransmissionTexture() {
        return this.getRef("transmissionTexture");
      }
      /**
      * Settings affecting the material's use of its transmission texture. If no texture is attached,
      * {@link TextureInfo} is `null`.
      */
      getTransmissionTextureInfo() {
        return this.getRef("transmissionTexture") ? this.getRef("transmissionTextureInfo") : null;
      }
      /** Sets transmission texture. See {@link Transmission.getTransmissionTexture getTransmissionTexture}. */
      setTransmissionTexture(texture) {
        return this.setRef("transmissionTexture", texture, { channels: R });
      }
    };
    var KHRMaterialsTransmission = class extends _gltf_transform_core.Extension {
      static EXTENSION_NAME = KHR_MATERIALS_TRANSMISSION;
      extensionName = KHR_MATERIALS_TRANSMISSION;
      prereadTypes = [_gltf_transform_core.PropertyType.MESH];
      prewriteTypes = [_gltf_transform_core.PropertyType.MESH];
      /** Creates a new Transmission property for use on a {@link Material}. */
      createTransmission() {
        return new Transmission(this.document.getGraph());
      }
      /** @hidden */
      read(_context) {
        return this;
      }
      /** @hidden */
      write(_context) {
        return this;
      }
      /** @hidden */
      preread(context) {
        const jsonDoc = context.jsonDoc;
        const materialDefs = jsonDoc.json.materials || [];
        const textureDefs = jsonDoc.json.textures || [];
        materialDefs.forEach((materialDef, materialIndex) => {
          if (materialDef.extensions && materialDef.extensions["KHR_materials_transmission"]) {
            const transmission = this.createTransmission();
            context.materials[materialIndex].setExtension(KHR_MATERIALS_TRANSMISSION, transmission);
            const transmissionDef = materialDef.extensions[KHR_MATERIALS_TRANSMISSION];
            if (transmissionDef.extras) transmission.setExtras(transmissionDef.extras);
            if (transmissionDef.transmissionFactor !== void 0) transmission.setTransmissionFactor(transmissionDef.transmissionFactor);
            if (transmissionDef.transmissionTexture !== void 0) {
              const textureInfoDef = transmissionDef.transmissionTexture;
              const texture = context.textures[textureDefs[textureInfoDef.index].source];
              transmission.setTransmissionTexture(texture);
              context.setTextureInfo(transmission.getTransmissionTextureInfo(), textureInfoDef);
            }
          }
        });
        return this;
      }
      /** @hidden */
      prewrite(context) {
        const jsonDoc = context.jsonDoc;
        this.document.getRoot().listMaterials().forEach((material) => {
          const transmission = material.getExtension(KHR_MATERIALS_TRANSMISSION);
          if (transmission) {
            const materialIndex = context.materialIndexMap.get(material);
            const materialDef = jsonDoc.json.materials[materialIndex];
            const transmissionDef = context.createPropertyDef(transmission);
            materialDef.extensions = materialDef.extensions || {};
            materialDef.extensions[KHR_MATERIALS_TRANSMISSION] = transmissionDef;
            transmissionDef.transmissionFactor = transmission.getTransmissionFactor();
            if (transmission.getTransmissionTexture()) {
              const texture = transmission.getTransmissionTexture();
              const textureInfo = transmission.getTransmissionTextureInfo();
              transmissionDef.transmissionTexture = context.createTextureInfoDef(texture, textureInfo);
            }
          }
        });
        return this;
      }
    };
    var Unlit = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = KHR_MATERIALS_UNLIT;
      init() {
        this.extensionName = KHR_MATERIALS_UNLIT;
        this.propertyType = "Unlit";
        this.parentTypes = [_gltf_transform_core.PropertyType.MATERIAL];
      }
    };
    var KHRMaterialsUnlit = class extends _gltf_transform_core.Extension {
      static EXTENSION_NAME = KHR_MATERIALS_UNLIT;
      extensionName = KHR_MATERIALS_UNLIT;
      prereadTypes = [_gltf_transform_core.PropertyType.MESH];
      prewriteTypes = [_gltf_transform_core.PropertyType.MESH];
      /** Creates a new Unlit property for use on a {@link Material}. */
      createUnlit() {
        return new Unlit(this.document.getGraph());
      }
      /** @hidden */
      read(_context) {
        return this;
      }
      /** @hidden */
      write(_context) {
        return this;
      }
      /** @hidden */
      preread(context) {
        (context.jsonDoc.json.materials || []).forEach((materialDef, materialIndex) => {
          if (materialDef.extensions && materialDef.extensions["KHR_materials_unlit"]) context.materials[materialIndex].setExtension(KHR_MATERIALS_UNLIT, this.createUnlit());
        });
        return this;
      }
      /** @hidden */
      prewrite(context) {
        const jsonDoc = context.jsonDoc;
        this.document.getRoot().listMaterials().forEach((material) => {
          if (material.getExtension("KHR_materials_unlit")) {
            const materialIndex = context.materialIndexMap.get(material);
            const materialDef = jsonDoc.json.materials[materialIndex];
            materialDef.extensions = materialDef.extensions || {};
            materialDef.extensions[KHR_MATERIALS_UNLIT] = {};
          }
        });
        return this;
      }
    };
    var Mapping = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = KHR_MATERIALS_VARIANTS;
      init() {
        this.extensionName = KHR_MATERIALS_VARIANTS;
        this.propertyType = "Mapping";
        this.parentTypes = ["MappingList"];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          material: null,
          variants: new _gltf_transform_core.RefSet()
        });
      }
      /** The {@link Material} designated for this {@link Primitive}, under the given variants. */
      getMaterial() {
        return this.getRef("material");
      }
      /** The {@link Material} designated for this {@link Primitive}, under the given variants. */
      setMaterial(material) {
        return this.setRef("material", material);
      }
      /** Adds a {@link Variant} to this mapping. */
      addVariant(variant) {
        return this.addRef("variants", variant);
      }
      /** Removes a {@link Variant} from this mapping. */
      removeVariant(variant) {
        return this.removeRef("variants", variant);
      }
      /** Lists {@link Variant}s in this mapping. */
      listVariants() {
        return this.listRefs("variants");
      }
    };
    var MappingList = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = KHR_MATERIALS_VARIANTS;
      init() {
        this.extensionName = KHR_MATERIALS_VARIANTS;
        this.propertyType = "MappingList";
        this.parentTypes = [_gltf_transform_core.PropertyType.PRIMITIVE];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), { mappings: new _gltf_transform_core.RefSet() });
      }
      /** Adds a {@link Mapping} to this mapping. */
      addMapping(mapping) {
        return this.addRef("mappings", mapping);
      }
      /** Removes a {@link Mapping} from the list for this {@link Primitive}. */
      removeMapping(mapping) {
        return this.removeRef("mappings", mapping);
      }
      /** Lists {@link Mapping}s in this {@link Primitive}. */
      listMappings() {
        return this.listRefs("mappings");
      }
    };
    var Variant = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = KHR_MATERIALS_VARIANTS;
      init() {
        this.extensionName = KHR_MATERIALS_VARIANTS;
        this.propertyType = "Variant";
        this.parentTypes = ["MappingList"];
      }
    };
    var KHRMaterialsVariants = class extends _gltf_transform_core.Extension {
      extensionName = KHR_MATERIALS_VARIANTS;
      static EXTENSION_NAME = KHR_MATERIALS_VARIANTS;
      /** Creates a new MappingList property. */
      createMappingList() {
        return new MappingList(this.document.getGraph());
      }
      /** Creates a new Variant property. */
      createVariant(name = "") {
        return new Variant(this.document.getGraph(), name);
      }
      /** Creates a new Mapping property. */
      createMapping() {
        return new Mapping(this.document.getGraph());
      }
      /** Lists all Variants on the current Document. */
      listVariants() {
        return Array.from(this.properties).filter((prop) => prop instanceof Variant);
      }
      /** @hidden */
      read(context) {
        const jsonDoc = context.jsonDoc;
        if (!jsonDoc.json.extensions || !jsonDoc.json.extensions["KHR_materials_variants"]) return this;
        const variants = (jsonDoc.json.extensions["KHR_materials_variants"].variants || []).map((variantDef) => this.createVariant().setName(variantDef.name || ""));
        (jsonDoc.json.meshes || []).forEach((meshDef, meshIndex) => {
          const mesh = context.meshes[meshIndex];
          (meshDef.primitives || []).forEach((primDef, primIndex) => {
            if (!primDef.extensions || !primDef.extensions["KHR_materials_variants"]) return;
            const mappingList = this.createMappingList();
            const variantPrimDef = primDef.extensions[KHR_MATERIALS_VARIANTS];
            for (const mappingDef of variantPrimDef.mappings) {
              const mapping = this.createMapping();
              if (mappingDef.material !== void 0) mapping.setMaterial(context.materials[mappingDef.material]);
              for (const variantIndex of mappingDef.variants || []) mapping.addVariant(variants[variantIndex]);
              mappingList.addMapping(mapping);
            }
            mesh.listPrimitives()[primIndex].setExtension(KHR_MATERIALS_VARIANTS, mappingList);
          });
        });
        return this;
      }
      /** @hidden */
      write(context) {
        const jsonDoc = context.jsonDoc;
        const variants = this.listVariants();
        if (!variants.length) return this;
        const variantDefs = [];
        const variantIndexMap = /* @__PURE__ */ new Map();
        for (const variant of variants) {
          variantIndexMap.set(variant, variantDefs.length);
          variantDefs.push(context.createPropertyDef(variant));
        }
        for (const mesh of this.document.getRoot().listMeshes()) {
          const meshIndex = context.meshIndexMap.get(mesh);
          mesh.listPrimitives().forEach((prim, primIndex) => {
            const mappingList = prim.getExtension(KHR_MATERIALS_VARIANTS);
            if (!mappingList) return;
            const primDef = context.jsonDoc.json.meshes[meshIndex].primitives[primIndex];
            const mappingDefs = mappingList.listMappings().map((mapping) => {
              const mappingDef = context.createPropertyDef(mapping);
              const material = mapping.getMaterial();
              if (material) mappingDef.material = context.materialIndexMap.get(material);
              mappingDef.variants = mapping.listVariants().map((variant) => variantIndexMap.get(variant));
              return mappingDef;
            });
            primDef.extensions = primDef.extensions || {};
            primDef.extensions[KHR_MATERIALS_VARIANTS] = { mappings: mappingDefs };
          });
        }
        jsonDoc.json.extensions = jsonDoc.json.extensions || {};
        jsonDoc.json.extensions[KHR_MATERIALS_VARIANTS] = { variants: variantDefs };
        return this;
      }
    };
    var { G } = _gltf_transform_core.TextureChannel;
    var Volume = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = KHR_MATERIALS_VOLUME;
      init() {
        this.extensionName = KHR_MATERIALS_VOLUME;
        this.propertyType = "Volume";
        this.parentTypes = [_gltf_transform_core.PropertyType.MATERIAL];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          thicknessFactor: 0,
          thicknessTexture: null,
          thicknessTextureInfo: new _gltf_transform_core.TextureInfo(this.graph, "thicknessTexture"),
          attenuationDistance: Infinity,
          attenuationColor: [
            1,
            1,
            1
          ]
        });
      }
      /**********************************************************************************************
      * Thickness.
      */
      /**
      * Thickness of the volume beneath the surface in meters in the local coordinate system of the
      * node. If the value is 0 the material is thin-walled. Otherwise the material is a volume
      * boundary. The doubleSided property has no effect on volume boundaries.
      */
      getThicknessFactor() {
        return this.get("thicknessFactor");
      }
      /**
      * Thickness of the volume beneath the surface in meters in the local coordinate system of the
      * node. If the value is 0 the material is thin-walled. Otherwise the material is a volume
      * boundary. The doubleSided property has no effect on volume boundaries.
      */
      setThicknessFactor(factor) {
        return this.set("thicknessFactor", factor);
      }
      /**
      * Texture that defines the thickness, stored in the G channel. This will be multiplied by
      * thicknessFactor.
      */
      getThicknessTexture() {
        return this.getRef("thicknessTexture");
      }
      /**
      * Settings affecting the material's use of its thickness texture. If no texture is attached,
      * {@link TextureInfo} is `null`.
      */
      getThicknessTextureInfo() {
        return this.getRef("thicknessTexture") ? this.getRef("thicknessTextureInfo") : null;
      }
      /**
      * Texture that defines the thickness, stored in the G channel. This will be multiplied by
      * thicknessFactor.
      */
      setThicknessTexture(texture) {
        return this.setRef("thicknessTexture", texture, { channels: G });
      }
      /**********************************************************************************************
      * Attenuation.
      */
      /**
      * Density of the medium given as the average distance in meters that light travels in the
      * medium before interacting with a particle.
      */
      getAttenuationDistance() {
        return this.get("attenuationDistance");
      }
      /**
      * Density of the medium given as the average distance in meters that light travels in the
      * medium before interacting with a particle.
      */
      setAttenuationDistance(distance) {
        return this.set("attenuationDistance", distance);
      }
      /**
      * Color (linear) that white light turns into due to absorption when reaching the attenuation
      * distance.
      */
      getAttenuationColor() {
        return this.get("attenuationColor");
      }
      /**
      * Color (linear) that white light turns into due to absorption when reaching the attenuation
      * distance.
      */
      setAttenuationColor(color) {
        return this.set("attenuationColor", color);
      }
    };
    var KHRMaterialsVolume = class extends _gltf_transform_core.Extension {
      static EXTENSION_NAME = KHR_MATERIALS_VOLUME;
      extensionName = KHR_MATERIALS_VOLUME;
      prereadTypes = [_gltf_transform_core.PropertyType.MESH];
      prewriteTypes = [_gltf_transform_core.PropertyType.MESH];
      /** Creates a new Volume property for use on a {@link Material}. */
      createVolume() {
        return new Volume(this.document.getGraph());
      }
      /** @hidden */
      read(_context) {
        return this;
      }
      /** @hidden */
      write(_context) {
        return this;
      }
      /** @hidden */
      preread(context) {
        const jsonDoc = context.jsonDoc;
        const materialDefs = jsonDoc.json.materials || [];
        const textureDefs = jsonDoc.json.textures || [];
        materialDefs.forEach((materialDef, materialIndex) => {
          if (materialDef.extensions && materialDef.extensions["KHR_materials_volume"]) {
            const volume = this.createVolume();
            context.materials[materialIndex].setExtension(KHR_MATERIALS_VOLUME, volume);
            const volumeDef = materialDef.extensions[KHR_MATERIALS_VOLUME];
            if (volumeDef.extras) volume.setExtras(volumeDef.extras);
            if (volumeDef.thicknessFactor !== void 0) volume.setThicknessFactor(volumeDef.thicknessFactor);
            if (volumeDef.attenuationDistance !== void 0) volume.setAttenuationDistance(volumeDef.attenuationDistance);
            if (volumeDef.attenuationColor !== void 0) volume.setAttenuationColor(volumeDef.attenuationColor);
            if (volumeDef.thicknessTexture !== void 0) {
              const textureInfoDef = volumeDef.thicknessTexture;
              const texture = context.textures[textureDefs[textureInfoDef.index].source];
              volume.setThicknessTexture(texture);
              context.setTextureInfo(volume.getThicknessTextureInfo(), textureInfoDef);
            }
          }
        });
        return this;
      }
      /** @hidden */
      prewrite(context) {
        const jsonDoc = context.jsonDoc;
        this.document.getRoot().listMaterials().forEach((material) => {
          const volume = material.getExtension(KHR_MATERIALS_VOLUME);
          if (volume) {
            const materialIndex = context.materialIndexMap.get(material);
            const materialDef = jsonDoc.json.materials[materialIndex];
            const volumeDef = context.createPropertyDef(volume);
            materialDef.extensions = materialDef.extensions || {};
            materialDef.extensions[KHR_MATERIALS_VOLUME] = volumeDef;
            if (volume.getThicknessFactor() > 0) volumeDef.thicknessFactor = volume.getThicknessFactor();
            if (Number.isFinite(volume.getAttenuationDistance())) volumeDef.attenuationDistance = volume.getAttenuationDistance();
            if (!_gltf_transform_core.MathUtils.eq(volume.getAttenuationColor(), [
              1,
              1,
              1
            ])) volumeDef.attenuationColor = volume.getAttenuationColor();
            if (volume.getThicknessTexture()) {
              const texture = volume.getThicknessTexture();
              const textureInfo = volume.getThicknessTextureInfo();
              volumeDef.thicknessTexture = context.createTextureInfoDef(texture, textureInfo);
            }
          }
        });
        return this;
      }
    };
    var KHRMeshPrimitiveRestart = class extends _gltf_transform_core.Extension {
      extensionName = KHR_MESH_PRIMITIVE_RESTART;
      static EXTENSION_NAME = KHR_MESH_PRIMITIVE_RESTART;
      /** @hidden */
      read(_) {
        return this;
      }
      /** @hidden */
      write(_) {
        return this;
      }
    };
    var KHRMeshQuantization = class extends _gltf_transform_core.Extension {
      extensionName = KHR_MESH_QUANTIZATION;
      static EXTENSION_NAME = KHR_MESH_QUANTIZATION;
      /** @hidden */
      read(_) {
        return this;
      }
      /** @hidden */
      write(_) {
        return this;
      }
    };
    var Visibility = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = KHR_NODE_VISIBILITY;
      init() {
        this.extensionName = KHR_NODE_VISIBILITY;
        this.propertyType = "Visibility";
        this.parentTypes = [_gltf_transform_core.PropertyType.NODE];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), { visible: true });
      }
      /** Visibility of node and descendants. */
      getVisible() {
        return this.get("visible");
      }
      /** Visibility of node and descendants. */
      setVisible(visible) {
        return this.set("visible", visible);
      }
    };
    var KHRNodeVisibility = class extends _gltf_transform_core.Extension {
      static EXTENSION_NAME = KHR_NODE_VISIBILITY;
      extensionName = KHR_NODE_VISIBILITY;
      /** Creates a new Visibility property for use on a {@link Node}. */
      createVisibility() {
        return new Visibility(this.document.getGraph());
      }
      /** @hidden */
      read(context) {
        (context.jsonDoc.json.nodes || []).forEach((nodeDef, nodeIndex) => {
          if (nodeDef.extensions && nodeDef.extensions["KHR_node_visibility"]) {
            const visibility = this.createVisibility();
            context.nodes[nodeIndex].setExtension(KHR_NODE_VISIBILITY, visibility);
            const visibilityDef = nodeDef.extensions[KHR_NODE_VISIBILITY];
            if (visibilityDef.visible !== void 0) visibility.setVisible(visibilityDef.visible);
          }
        });
        return this;
      }
      /** @hidden */
      write(context) {
        const jsonDoc = context.jsonDoc;
        for (const node of this.document.getRoot().listNodes()) {
          const visibility = node.getExtension(KHR_NODE_VISIBILITY);
          if (!visibility) continue;
          const nodeIndex = context.nodeIndexMap.get(node);
          const nodeDef = jsonDoc.json.nodes[nodeIndex];
          nodeDef.extensions = nodeDef.extensions || {};
          nodeDef.extensions[KHR_NODE_VISIBILITY] = { visible: visibility.getVisible() };
        }
        return this;
      }
    };
    function isUncompressed(container) {
      return container.vkFormat > ktx_parse.VK_FORMAT_UNDEFINED && container.vkFormat <= ktx_parse.VK_FORMAT_E5B9G9R9_UFLOAT_PACK32;
    }
    function isUniversal(container) {
      const isBasisHDR = container.vkFormat === ktx_parse.VK_FORMAT_ASTC_4x4_SFLOAT_BLOCK_EXT && container.dataFormatDescriptor[0].colorModel === 167;
      return container.vkFormat === ktx_parse.VK_FORMAT_UNDEFINED || isBasisHDR;
    }
    var KTX2ImageUtils = class {
      match(array) {
        return array[0] === 171 && array[1] === 75 && array[2] === 84 && array[3] === 88 && array[4] === 32 && array[5] === 50 && array[6] === 48 && array[7] === 187 && array[8] === 13 && array[9] === 10 && array[10] === 26 && array[11] === 10;
      }
      getSize(array) {
        const container = (0, ktx_parse.read)(array);
        return [container.pixelWidth, container.pixelHeight];
      }
      getChannels(array) {
        const container = (0, ktx_parse.read)(array);
        const dfd = container.dataFormatDescriptor[0];
        if (isUncompressed(container)) return dfd.samples.length;
        if (isUniversal(container)) switch (dfd.colorModel) {
          case ktx_parse.KHR_DF_MODEL_ETC1S:
            return dfd.samples.length === 2 && (dfd.samples[1].channelType & 15) === 15 ? 4 : 3;
          case ktx_parse.KHR_DF_MODEL_UASTC:
            return (dfd.samples[0].channelType & 15) === 3 ? 4 : 3;
          default:
            throw new Error(`Unexpected KTX2 colorModel, "${dfd.colorModel}".`);
        }
        throw new Error(`Unexpected KTX2 vkFormat, "${container.vkFormat}".`);
      }
      getVRAMByteLength(array) {
        const container = (0, ktx_parse.read)(array);
        let uncompressedBytes = 0;
        if (isUniversal(container)) {
          const hasAlpha = this.getChannels(array) > 3;
          for (let i = 0; i < container.levels.length; i++) {
            const level = container.levels[i];
            if (level.uncompressedByteLength) uncompressedBytes += level.uncompressedByteLength;
            else {
              const levelWidth = Math.max(1, Math.floor(container.pixelWidth / Math.pow(2, i)));
              const levelHeight = Math.max(1, Math.floor(container.pixelHeight / Math.pow(2, i)));
              const blockSize = hasAlpha ? 16 : 8;
              uncompressedBytes += levelWidth / 4 * (levelHeight / 4) * blockSize;
            }
          }
        } else for (const level of container.levels) if (container.supercompressionScheme === ktx_parse.KHR_SUPERCOMPRESSION_NONE) uncompressedBytes += level.levelData.byteLength;
        else uncompressedBytes += level.uncompressedByteLength;
        return uncompressedBytes;
      }
    };
    var KHRTextureBasisu = class extends _gltf_transform_core.Extension {
      static EXTENSION_NAME = KHR_TEXTURE_BASISU;
      extensionName = KHR_TEXTURE_BASISU;
      /** @hidden */
      prereadTypes = [_gltf_transform_core.PropertyType.TEXTURE];
      /** @hidden */
      static register() {
        _gltf_transform_core.ImageUtils.registerFormat("image/ktx2", new KTX2ImageUtils());
      }
      /** @hidden */
      preread(context) {
        if (context.jsonDoc.json.textures) context.jsonDoc.json.textures.forEach((textureDef) => {
          if (textureDef.extensions && textureDef.extensions["KHR_texture_basisu"]) textureDef.source = textureDef.extensions[KHR_TEXTURE_BASISU].source;
        });
        return this;
      }
      /** @hidden */
      read(_context) {
        return this;
      }
      /** @hidden */
      write(context) {
        const jsonDoc = context.jsonDoc;
        this.document.getRoot().listTextures().forEach((texture) => {
          if (texture.getMimeType() === "image/ktx2") {
            const imageIndex = context.imageIndexMap.get(texture);
            jsonDoc.json.textures.forEach((textureDef) => {
              if (textureDef.source === imageIndex) {
                textureDef.extensions = textureDef.extensions || {};
                textureDef.extensions[KHR_TEXTURE_BASISU] = { source: textureDef.source };
                delete textureDef.source;
              }
            });
          }
        });
        return this;
      }
    };
    var Transform = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = KHR_TEXTURE_TRANSFORM;
      init() {
        this.extensionName = KHR_TEXTURE_TRANSFORM;
        this.propertyType = "Transform";
        this.parentTypes = [_gltf_transform_core.PropertyType.TEXTURE_INFO];
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          offset: [0, 0],
          rotation: 0,
          scale: [1, 1],
          texCoord: null
        });
      }
      getOffset() {
        return this.get("offset");
      }
      setOffset(offset) {
        return this.set("offset", offset);
      }
      getRotation() {
        return this.get("rotation");
      }
      setRotation(rotation) {
        return this.set("rotation", rotation);
      }
      getScale() {
        return this.get("scale");
      }
      setScale(scale) {
        return this.set("scale", scale);
      }
      getTexCoord() {
        return this.get("texCoord");
      }
      setTexCoord(texCoord) {
        return this.set("texCoord", texCoord);
      }
    };
    var KHRTextureTransform = class extends _gltf_transform_core.Extension {
      extensionName = KHR_TEXTURE_TRANSFORM;
      static EXTENSION_NAME = KHR_TEXTURE_TRANSFORM;
      /** Creates a new Transform property for use on a {@link TextureInfo}. */
      createTransform() {
        return new Transform(this.document.getGraph());
      }
      /** @hidden */
      read(context) {
        for (const [textureInfo, textureInfoDef] of Array.from(context.textureInfos.entries())) {
          if (!textureInfoDef.extensions || !textureInfoDef.extensions["KHR_texture_transform"]) continue;
          const transform = this.createTransform();
          const transformDef = textureInfoDef.extensions[KHR_TEXTURE_TRANSFORM];
          if (transformDef.offset !== void 0) transform.setOffset(transformDef.offset);
          if (transformDef.rotation !== void 0) transform.setRotation(transformDef.rotation);
          if (transformDef.scale !== void 0) transform.setScale(transformDef.scale);
          if (transformDef.texCoord !== void 0) transform.setTexCoord(transformDef.texCoord);
          textureInfo.setExtension(KHR_TEXTURE_TRANSFORM, transform);
        }
        return this;
      }
      /** @hidden */
      write(context) {
        const textureInfoEntries = Array.from(context.textureInfoDefMap.entries());
        for (const [textureInfo, textureInfoDef] of textureInfoEntries) {
          const transform = textureInfo.getExtension(KHR_TEXTURE_TRANSFORM);
          if (!transform) continue;
          textureInfoDef.extensions = textureInfoDef.extensions || {};
          const transformDef = {};
          const eq = _gltf_transform_core.MathUtils.eq;
          if (!eq(transform.getOffset(), [0, 0])) transformDef.offset = transform.getOffset();
          if (transform.getRotation() !== 0) transformDef.rotation = transform.getRotation();
          if (!eq(transform.getScale(), [1, 1])) transformDef.scale = transform.getScale();
          if (transform.getTexCoord() != null) transformDef.texCoord = transform.getTexCoord();
          textureInfoDef.extensions[KHR_TEXTURE_TRANSFORM] = transformDef;
        }
        return this;
      }
    };
    var PARENT_TYPES = [
      _gltf_transform_core.PropertyType.ROOT,
      _gltf_transform_core.PropertyType.SCENE,
      _gltf_transform_core.PropertyType.NODE,
      _gltf_transform_core.PropertyType.MESH,
      _gltf_transform_core.PropertyType.MATERIAL,
      _gltf_transform_core.PropertyType.TEXTURE,
      _gltf_transform_core.PropertyType.ANIMATION
    ];
    var Packet = class extends _gltf_transform_core.ExtensionProperty {
      static EXTENSION_NAME = KHR_XMP_JSON_LD;
      init() {
        this.extensionName = KHR_XMP_JSON_LD;
        this.propertyType = "Packet";
        this.parentTypes = PARENT_TYPES;
      }
      getDefaults() {
        return Object.assign(super.getDefaults(), {
          context: {},
          properties: {}
        });
      }
      /**********************************************************************************************
      * Context.
      */
      /**
      * Returns the XMP context definition URL for the given term.
      * See: https://json-ld.org/spec/latest/json-ld/#the-context
      * @param term Case-sensitive term. Usually a concise, lowercase, alphanumeric identifier.
      */
      getContext() {
        return this.get("context");
      }
      /**
      * Sets the XMP context definition URL for the given term.
      * See: https://json-ld.org/spec/latest/json-ld/#the-context
      *
      * Example:
      *
      * ```typescript
      * packet.setContext({
      *   dc: 'http://purl.org/dc/elements/1.1/',
      *   model3d: 'https://schema.khronos.org/model3d/xsd/1.0/',
      * });
      * ```
      *
      * @param term Case-sensitive term. Usually a concise, lowercase, alphanumeric identifier.
      * @param definition URI for XMP namespace.
      */
      setContext(context) {
        return this.set("context", { ...context });
      }
      /**********************************************************************************************
      * Properties.
      */
      /**
      * Lists properties defined in this packet.
      *
      * Example:
      *
      * ```typescript
      * packet.listProperties(); // → ['dc:Language', 'dc:Creator', 'xmp:CreateDate']
      * ```
      */
      listProperties() {
        return Object.keys(this.get("properties"));
      }
      /**
      * Returns the value of a property, as a literal or JSONLD object.
      *
      * Example:
      *
      * ```typescript
      * packet.getProperty('dc:Creator'); // → {"@list": ["Acme, Inc."]}
      * packet.getProperty('dc:Title'); // → {"@type": "rdf:Alt", "rdf:_1": {"@language": "en-US", "@value": "Lamp"}}
      * packet.getProperty('xmp:CreateDate'); // → "2022-01-01"
      * ```
      */
      getProperty(name) {
        const properties = this.get("properties");
        return name in properties ? properties[name] : null;
      }
      /**
      * Sets the value of a property, as a literal or JSONLD object.
      *
      * Example:
      *
      * ```typescript
      * packet.setProperty('dc:Creator', {'@list': ['Acme, Inc.']});
      * packet.setProperty('dc:Title', {
      * 	'@type': 'rdf:Alt',
      * 	'rdf:_1': {'@language': 'en-US', '@value': 'Lamp'}
      * });
      * packet.setProperty('model3d:preferredSurfaces', {'@list': ['vertical']});
      * ```
      */
      setProperty(name, value) {
        this._assertContext(name);
        const properties = { ...this.get("properties") };
        if (value) properties[name] = value;
        else delete properties[name];
        return this.set("properties", properties);
      }
      /**********************************************************************************************
      * Serialize / Deserialize.
      */
      /**
      * Serializes the packet context and properties to a JSONLD object.
      */
      toJSONLD() {
        return {
          "@context": copyJSON(this.get("context")),
          ...copyJSON(this.get("properties"))
        };
      }
      /**
      * Deserializes a JSONLD packet, then overwrites existing context and properties with
      * the new values.
      */
      fromJSONLD(jsonld) {
        jsonld = copyJSON(jsonld);
        const context = jsonld["@context"];
        if (context) this.set("context", context);
        delete jsonld["@context"];
        return this.set("properties", jsonld);
      }
      /**********************************************************************************************
      * Validation.
      */
      /** @hidden */
      _assertContext(name) {
        if (!(name.split(":")[0] in this.get("context"))) throw new Error(`${KHR_XMP_JSON_LD}: Missing context for term, "${name}".`);
      }
    };
    function copyJSON(object) {
      return JSON.parse(JSON.stringify(object));
    }
    var KHRXMP = class extends _gltf_transform_core.Extension {
      extensionName = KHR_XMP_JSON_LD;
      static EXTENSION_NAME = KHR_XMP_JSON_LD;
      /** Creates a new XMP packet, to be linked with a {@link Document} or {@link Property Properties}. */
      createPacket() {
        return new Packet(this.document.getGraph());
      }
      /** Lists XMP packets currently defined in a {@link Document}. */
      listPackets() {
        return Array.from(this.properties);
      }
      /** @hidden */
      read(context) {
        const extensionDef = context.jsonDoc.json.extensions?.[KHR_XMP_JSON_LD];
        if (!extensionDef || !extensionDef.packets) return this;
        const json = context.jsonDoc.json;
        const root = this.document.getRoot();
        const packets = extensionDef.packets.map((packetDef) => this.createPacket().fromJSONLD(packetDef));
        const defLists = [
          [json.asset],
          json.scenes,
          json.nodes,
          json.meshes,
          json.materials,
          json.images,
          json.animations
        ];
        const propertyLists = [
          [root],
          root.listScenes(),
          root.listNodes(),
          root.listMeshes(),
          root.listMaterials(),
          root.listTextures(),
          root.listAnimations()
        ];
        for (let i = 0; i < defLists.length; i++) {
          const defs = defLists[i] || [];
          for (let j = 0; j < defs.length; j++) {
            const def = defs[j];
            if (def.extensions && def.extensions["KHR_xmp_json_ld"]) {
              const xmpDef = def.extensions[KHR_XMP_JSON_LD];
              propertyLists[i][j].setExtension(KHR_XMP_JSON_LD, packets[xmpDef.packet]);
            }
          }
        }
        return this;
      }
      /** @hidden */
      write(context) {
        const { json } = context.jsonDoc;
        const packetDefs = [];
        for (const packet of this.properties) {
          packetDefs.push(packet.toJSONLD());
          for (const parent of packet.listParents()) {
            let parentDef;
            switch (parent.propertyType) {
              case _gltf_transform_core.PropertyType.ROOT:
                parentDef = json.asset;
                break;
              case _gltf_transform_core.PropertyType.SCENE:
                parentDef = json.scenes[context.sceneIndexMap.get(parent)];
                break;
              case _gltf_transform_core.PropertyType.NODE:
                parentDef = json.nodes[context.nodeIndexMap.get(parent)];
                break;
              case _gltf_transform_core.PropertyType.MESH:
                parentDef = json.meshes[context.meshIndexMap.get(parent)];
                break;
              case _gltf_transform_core.PropertyType.MATERIAL:
                parentDef = json.materials[context.materialIndexMap.get(parent)];
                break;
              case _gltf_transform_core.PropertyType.TEXTURE:
                parentDef = json.images[context.imageIndexMap.get(parent)];
                break;
              case _gltf_transform_core.PropertyType.ANIMATION:
                parentDef = json.animations[context.animationIndexMap.get(parent)];
                break;
              default:
                parentDef = null;
                this.document.getLogger().warn(`[${KHR_XMP_JSON_LD}]: Unsupported parent property, "${parent.propertyType}"`);
            }
            if (!parentDef) continue;
            parentDef.extensions = parentDef.extensions || {};
            parentDef.extensions[KHR_XMP_JSON_LD] = { packet: packetDefs.length - 1 };
          }
        }
        if (packetDefs.length > 0) {
          json.extensions = json.extensions || {};
          json.extensions[KHR_XMP_JSON_LD] = { packets: packetDefs };
        }
        return this;
      }
    };
    var KHRONOS_EXTENSIONS = [
      KHRAccessorFloat16,
      KHRAccessorFloat64,
      KHRDracoMeshCompression,
      KHRLightsPunctual,
      KHRMaterialsAnisotropy,
      KHRMaterialsClearcoat,
      KHRMaterialsDiffuseTransmission,
      KHRMaterialsDispersion,
      KHRMaterialsEmissiveStrength,
      KHRMaterialsIOR,
      KHRMaterialsIridescence,
      KHRMaterialsPBRSpecularGlossiness,
      KHRMaterialsSpecular,
      KHRMaterialsSheen,
      KHRMaterialsTransmission,
      KHRMaterialsUnlit,
      KHRMaterialsVariants,
      KHRMaterialsVolume,
      KHRMeshPrimitiveRestart,
      KHRMeshQuantization,
      KHRNodeVisibility,
      KHRTextureBasisu,
      KHRTextureTransform,
      KHRXMP
    ];
    var ALL_EXTENSIONS2 = [
      EXTMeshGPUInstancing,
      EXTMeshFeatures,
      EXTMeshoptCompression,
      EXTStructuralMetadata,
      EXTTextureAVIF,
      EXTTextureWebP,
      ...KHRONOS_EXTENSIONS
    ];
    exports2.ALL_EXTENSIONS = ALL_EXTENSIONS2;
    exports2.Anisotropy = Anisotropy;
    exports2.Class = Class;
    exports2.ClassProperty = ClassProperty;
    exports2.Clearcoat = Clearcoat;
    exports2.DiffuseTransmission = DiffuseTransmission;
    exports2.Dispersion = Dispersion;
    exports2.EXTMeshFeatures = EXTMeshFeatures;
    exports2.EXTMeshGPUInstancing = EXTMeshGPUInstancing;
    exports2.EXTMeshoptCompression = EXTMeshoptCompression;
    exports2.EXTStructuralMetadata = EXTStructuralMetadata;
    exports2.EXTTextureAVIF = EXTTextureAVIF;
    exports2.EXTTextureWebP = EXTTextureWebP;
    exports2.EmissiveStrength = EmissiveStrength;
    exports2.Enum = Enum;
    exports2.EnumValue = EnumValue;
    exports2.FeatureID = FeatureID;
    exports2.FeatureIDTexture = FeatureIDTexture;
    exports2.Features = Features;
    exports2.INSTANCE_ATTRIBUTE = INSTANCE_ATTRIBUTE;
    exports2.IOR = IOR;
    exports2.InstancedMesh = InstancedMesh;
    exports2.Iridescence = Iridescence;
    exports2.KHRAccessorFloat16 = KHRAccessorFloat16;
    exports2.KHRAccessorFloat64 = KHRAccessorFloat64;
    exports2.KHRDracoMeshCompression = KHRDracoMeshCompression;
    exports2.KHRLightsPunctual = KHRLightsPunctual;
    exports2.KHRMaterialsAnisotropy = KHRMaterialsAnisotropy;
    exports2.KHRMaterialsClearcoat = KHRMaterialsClearcoat;
    exports2.KHRMaterialsDiffuseTransmission = KHRMaterialsDiffuseTransmission;
    exports2.KHRMaterialsDispersion = KHRMaterialsDispersion;
    exports2.KHRMaterialsEmissiveStrength = KHRMaterialsEmissiveStrength;
    exports2.KHRMaterialsIOR = KHRMaterialsIOR;
    exports2.KHRMaterialsIridescence = KHRMaterialsIridescence;
    exports2.KHRMaterialsPBRSpecularGlossiness = KHRMaterialsPBRSpecularGlossiness;
    exports2.KHRMaterialsSheen = KHRMaterialsSheen;
    exports2.KHRMaterialsSpecular = KHRMaterialsSpecular;
    exports2.KHRMaterialsTransmission = KHRMaterialsTransmission;
    exports2.KHRMaterialsUnlit = KHRMaterialsUnlit;
    exports2.KHRMaterialsVariants = KHRMaterialsVariants;
    exports2.KHRMaterialsVolume = KHRMaterialsVolume;
    exports2.KHRMeshPrimitiveRestart = KHRMeshPrimitiveRestart;
    exports2.KHRMeshQuantization = KHRMeshQuantization;
    exports2.KHRNodeVisibility = KHRNodeVisibility;
    exports2.KHRONOS_EXTENSIONS = KHRONOS_EXTENSIONS;
    exports2.KHRTextureBasisu = KHRTextureBasisu;
    exports2.KHRTextureTransform = KHRTextureTransform;
    exports2.KHRXMP = KHRXMP;
    exports2.Light = Light;
    exports2.Mapping = Mapping;
    exports2.MappingList = MappingList;
    exports2.MeshPrimitiveStructuralMetadata = MeshPrimitiveStructuralMetadata;
    exports2.NodeStructuralMetadata = NodeStructuralMetadata;
    exports2.PBRSpecularGlossiness = PBRSpecularGlossiness;
    exports2.Packet = Packet;
    exports2.PropertyAttribute = PropertyAttribute;
    exports2.PropertyAttributeProperty = PropertyAttributeProperty;
    exports2.PropertyTable = PropertyTable;
    exports2.PropertyTableProperty = PropertyTableProperty;
    exports2.PropertyTexture = PropertyTexture;
    exports2.PropertyTextureProperty = PropertyTextureProperty;
    exports2.Schema = Schema;
    exports2.Sheen = Sheen;
    exports2.Specular = Specular;
    exports2.StructuralMetadata = StructuralMetadata;
    exports2.Transform = Transform;
    exports2.Transmission = Transmission;
    exports2.Unlit = Unlit;
    exports2.Variant = Variant;
    exports2.Visibility = Visibility;
    exports2.Volume = Volume;
  }
});

// node_modules/draco3dgltf/draco_encoder_gltf_nodejs.js
var require_draco_encoder_gltf_nodejs = __commonJS({
  "node_modules/draco3dgltf/draco_encoder_gltf_nodejs.js"(exports2, module2) {
    var $jscomp = $jscomp || {};
    $jscomp.scope = {};
    $jscomp.ASSUME_ES2020 = false;
    $jscomp.ASSUME_ES6 = $jscomp.ASSUME_ES2020;
    $jscomp.ASSUME_ES5 = $jscomp.ASSUME_ES6;
    $jscomp.ASSUME_NO_NATIVE_MAP = false;
    $jscomp.ASSUME_NO_NATIVE_SET = false;
    $jscomp.ISOLATE_POLYFILLS = false;
    $jscomp.FORCE_POLYFILL_PROMISE = false;
    $jscomp.FORCE_POLYFILL_PROMISE_WHEN_NO_UNHANDLED_REJECTION = false;
    $jscomp.INSTRUMENT_ASYNC_CONTEXT = true;
    $jscomp.objectCreate = $jscomp.ASSUME_ES5 || typeof Object.create == "function" ? Object.create : function(e) {
      var h = function() {
      };
      h.prototype = e;
      return new h();
    };
    $jscomp.defineProperty = $jscomp.ASSUME_ES5 || typeof Object.defineProperties == "function" ? Object.defineProperty : function(e, h, n) {
      if (e == Array.prototype || e == Object.prototype) return e;
      e[h] = n.value;
      return e;
    };
    $jscomp.getGlobal = function(e) {
      e = ["object" == typeof globalThis && globalThis, e, "object" == typeof window && window, "object" == typeof self && self, "object" == typeof global && global];
      for (var h = 0; h < e.length; ++h) {
        var n = e[h];
        if (n && n.Math == Math) return n;
      }
      throw Error("Cannot find global object");
    };
    $jscomp.global = $jscomp.ASSUME_ES2020 ? globalThis : $jscomp.getGlobal(exports2);
    $jscomp.IS_SYMBOL_NATIVE = typeof Symbol === "function" && typeof /* @__PURE__ */ Symbol("x") === "symbol";
    $jscomp.TRUST_ES6_POLYFILLS = !$jscomp.ISOLATE_POLYFILLS || $jscomp.IS_SYMBOL_NATIVE;
    $jscomp.polyfills = {};
    $jscomp.propertyToPolyfillSymbol = {};
    $jscomp.POLYFILL_PREFIX = "$jscp$";
    $jscomp.TYPED_ARRAY_CLASSES = (function() {
      var e = "Int8 Uint8 Uint8Clamped Int16 Uint16 Int32 Uint32 Float32 Float64".split(" ");
      $jscomp.global.BigInt64Array && (e.push("BigInt64"), e.push("BigUint64"));
      return e;
    })();
    $jscomp.polyfillTypedArrayMethod = function(e, h, n, r) {
      if (h) for (var m = 0; m < $jscomp.TYPED_ARRAY_CLASSES.length; m++) {
        var u = $jscomp.TYPED_ARRAY_CLASSES[m] + "Array.prototype." + e;
        $jscomp.ISOLATE_POLYFILLS ? $jscomp.polyfillIsolated(u, h, n, r) : $jscomp.polyfillUnisolated(u, h, n, r);
      }
    };
    $jscomp.polyfill = function(e, h, n, r) {
      h && ($jscomp.ISOLATE_POLYFILLS ? $jscomp.polyfillIsolated(e, h, n, r) : $jscomp.polyfillUnisolated(e, h, n, r));
    };
    $jscomp.polyfillUnisolated = function(e, h, n, r) {
      n = $jscomp.global;
      e = e.split(".");
      for (r = 0; r < e.length - 1; r++) {
        var m = e[r];
        if (!(m in n)) return;
        n = n[m];
      }
      e = e[e.length - 1];
      r = n[e];
      h = h(r);
      h != r && h != null && $jscomp.defineProperty(n, e, { configurable: true, writable: true, value: h });
    };
    $jscomp.polyfillIsolated = function(e, h, n, r) {
      var m = e.split(".");
      e = m.length === 1;
      r = m[0];
      r = !e && r in $jscomp.polyfills ? $jscomp.polyfills : $jscomp.global;
      for (var u = 0; u < m.length - 1; u++) {
        var k = m[u];
        if (!(k in r)) return;
        r = r[k];
      }
      m = m[m.length - 1];
      n = $jscomp.IS_SYMBOL_NATIVE && n === "es6" ? r[m] : null;
      h = h(n);
      h != null && (e ? $jscomp.defineProperty($jscomp.polyfills, m, { configurable: true, writable: true, value: h }) : h !== n && ($jscomp.propertyToPolyfillSymbol[m] === void 0 && (n = Math.random() * 1e9 >>> 0, $jscomp.propertyToPolyfillSymbol[m] = $jscomp.IS_SYMBOL_NATIVE ? $jscomp.global.Symbol(m) : $jscomp.POLYFILL_PREFIX + n + "$" + m), $jscomp.defineProperty(r, $jscomp.propertyToPolyfillSymbol[m], { configurable: true, writable: true, value: h })));
    };
    $jscomp.getConstructImplementation = function() {
      function e() {
        function n() {
        }
        new n();
        Reflect.construct(n, [], function() {
        });
        return new n() instanceof n;
      }
      if ($jscomp.TRUST_ES6_POLYFILLS && typeof Reflect != "undefined" && Reflect.construct) {
        if (e()) return Reflect.construct;
        var h = Reflect.construct;
        return function(n, r, m) {
          n = h(n, r);
          m && Reflect.setPrototypeOf(n, m.prototype);
          return n;
        };
      }
      return function(n, r, m) {
        m === void 0 && (m = n);
        m = $jscomp.objectCreate(m.prototype || Object.prototype);
        return Function.prototype.apply.call(n, m, r) || m;
      };
    };
    $jscomp.construct = { valueOf: $jscomp.getConstructImplementation }.valueOf();
    $jscomp.underscoreProtoCanBeSet = function() {
      var e = { a: true }, h = {};
      try {
        return h.__proto__ = e, h.a;
      } catch (n) {
      }
      return false;
    };
    $jscomp.setPrototypeOf = $jscomp.ASSUME_ES6 || $jscomp.TRUST_ES6_POLYFILLS && typeof Object.setPrototypeOf == "function" ? Object.setPrototypeOf : $jscomp.underscoreProtoCanBeSet() ? function(e, h) {
      e.__proto__ = h;
      if (e.__proto__ !== h) throw new TypeError(e + " is not extensible");
      return e;
    } : null;
    $jscomp.inherits = function(e, h) {
      e.prototype = $jscomp.objectCreate(h.prototype);
      e.prototype.constructor = e;
      if ($jscomp.ASSUME_ES6 || $jscomp.setPrototypeOf) {
        var n = $jscomp.setPrototypeOf;
        n(e, h);
      } else for (n in h) if (n != "prototype") if (Object.defineProperties) {
        var r = Object.getOwnPropertyDescriptor(h, n);
        r && Object.defineProperty(e, n, r);
      } else e[n] = h[n];
      e.superClass_ = h.prototype;
    };
    $jscomp.arrayIteratorImpl = function(e) {
      var h = 0;
      return function() {
        return h < e.length ? { done: false, value: e[h++] } : { done: true };
      };
    };
    $jscomp.arrayIterator = function(e) {
      return { next: $jscomp.arrayIteratorImpl(e) };
    };
    $jscomp.makeIterator = function(e) {
      var h = typeof Symbol != "undefined" && Symbol.iterator && e[Symbol.iterator];
      if (h) return h.call(e);
      if (typeof e.length == "number") return $jscomp.arrayIterator(e);
      throw Error(String(e) + " is not an iterable or ArrayLike");
    };
    $jscomp.arrayFromIterator = function(e) {
      for (var h, n = []; !(h = e.next()).done; ) n.push(h.value);
      return n;
    };
    $jscomp.arrayFromIterable = function(e) {
      return e instanceof Array ? e : $jscomp.arrayFromIterator($jscomp.makeIterator(e));
    };
    $jscomp.createTemplateTagFirstArg = function(e) {
      return $jscomp.createTemplateTagFirstArgWithRaw(e, e);
    };
    $jscomp.createTemplateTagFirstArgWithRaw = function(e, h) {
      e.raw = h;
      Object.freeze && (Object.freeze(e), Object.freeze(h));
      return e;
    };
    $jscomp.generator = {};
    $jscomp.generator.ensureIteratorResultIsObject_ = function(e) {
      if (!(e instanceof Object)) throw new TypeError("Iterator result " + e + " is not an object");
    };
    $jscomp.generator.Context = function() {
      this.isRunning_ = false;
      this.yieldAllIterator_ = null;
      this.yieldResult = void 0;
      this.nextAddress = 1;
      this.finallyAddress_ = this.catchAddress_ = 0;
      this.finallyContexts_ = this.abruptCompletion_ = null;
    };
    $jscomp.generator.Context.prototype.start_ = function() {
      if (this.isRunning_) throw new TypeError("Generator is already running");
      this.isRunning_ = true;
    };
    $jscomp.generator.Context.prototype.stop_ = function() {
      this.isRunning_ = false;
    };
    $jscomp.generator.Context.prototype.jumpToErrorHandler_ = function() {
      this.nextAddress = this.catchAddress_ || this.finallyAddress_;
    };
    $jscomp.generator.Context.prototype.next_ = function(e) {
      this.yieldResult = e;
    };
    $jscomp.generator.Context.prototype.throw_ = function(e) {
      this.abruptCompletion_ = { exception: e, isException: true };
      this.jumpToErrorHandler_();
    };
    $jscomp.generator.Context.prototype.getNextAddressJsc = function() {
      return this.nextAddress;
    };
    $jscomp.generator.Context.prototype.getNextAddressJsc = function() {
      return this.nextAddress;
    };
    $jscomp.generator.Context.prototype.getYieldResultJsc = function() {
      return this.yieldResult;
    };
    $jscomp.generator.Context.prototype.getYieldResultJsc = function() {
      return this.yieldResult;
    };
    $jscomp.generator.Context.prototype.return = function(e) {
      this.abruptCompletion_ = { return: e };
      this.nextAddress = this.finallyAddress_;
    };
    $jscomp.generator.Context.prototype["return"] = $jscomp.generator.Context.prototype.return;
    $jscomp.generator.Context.prototype.jumpThroughFinallyBlocks = function(e) {
      this.abruptCompletion_ = { jumpTo: e };
      this.nextAddress = this.finallyAddress_;
    };
    $jscomp.generator.Context.prototype.jumpThroughFinallyBlocks = $jscomp.generator.Context.prototype.jumpThroughFinallyBlocks;
    $jscomp.generator.Context.prototype.yield = function(e, h) {
      this.nextAddress = h;
      return { value: e };
    };
    $jscomp.generator.Context.prototype.yield = $jscomp.generator.Context.prototype.yield;
    $jscomp.generator.Context.prototype.yieldAll = function(e, h) {
      e = $jscomp.makeIterator(e);
      var n = e.next();
      $jscomp.generator.ensureIteratorResultIsObject_(n);
      if (n.done) this.yieldResult = n.value, this.nextAddress = h;
      else return this.yieldAllIterator_ = e, this.yield(n.value, h);
    };
    $jscomp.generator.Context.prototype.yieldAll = $jscomp.generator.Context.prototype.yieldAll;
    $jscomp.generator.Context.prototype.jumpTo = function(e) {
      this.nextAddress = e;
    };
    $jscomp.generator.Context.prototype.jumpTo = $jscomp.generator.Context.prototype.jumpTo;
    $jscomp.generator.Context.prototype.jumpToEnd = function() {
      this.nextAddress = 0;
    };
    $jscomp.generator.Context.prototype.jumpToEnd = $jscomp.generator.Context.prototype.jumpToEnd;
    $jscomp.generator.Context.prototype.setCatchFinallyBlocks = function(e, h) {
      this.catchAddress_ = e;
      h != void 0 && (this.finallyAddress_ = h);
    };
    $jscomp.generator.Context.prototype.setCatchFinallyBlocks = $jscomp.generator.Context.prototype.setCatchFinallyBlocks;
    $jscomp.generator.Context.prototype.setFinallyBlock = function(e) {
      this.catchAddress_ = 0;
      this.finallyAddress_ = e || 0;
    };
    $jscomp.generator.Context.prototype.setFinallyBlock = $jscomp.generator.Context.prototype.setFinallyBlock;
    $jscomp.generator.Context.prototype.leaveTryBlock = function(e, h) {
      this.nextAddress = e;
      this.catchAddress_ = h || 0;
    };
    $jscomp.generator.Context.prototype.leaveTryBlock = $jscomp.generator.Context.prototype.leaveTryBlock;
    $jscomp.generator.Context.prototype.enterCatchBlock = function(e) {
      this.catchAddress_ = e || 0;
      e = this.abruptCompletion_.exception;
      this.abruptCompletion_ = null;
      return e;
    };
    $jscomp.generator.Context.prototype.enterCatchBlock = $jscomp.generator.Context.prototype.enterCatchBlock;
    $jscomp.generator.Context.prototype.enterFinallyBlock = function(e, h, n) {
      n ? this.finallyContexts_[n] = this.abruptCompletion_ : this.finallyContexts_ = [this.abruptCompletion_];
      this.catchAddress_ = e || 0;
      this.finallyAddress_ = h || 0;
    };
    $jscomp.generator.Context.prototype.enterFinallyBlock = $jscomp.generator.Context.prototype.enterFinallyBlock;
    $jscomp.generator.Context.prototype.leaveFinallyBlock = function(e, h) {
      h = this.finallyContexts_.splice(h || 0)[0];
      if (h = this.abruptCompletion_ = this.abruptCompletion_ || h) {
        if (h.isException) return this.jumpToErrorHandler_();
        h.jumpTo != void 0 && this.finallyAddress_ < h.jumpTo ? (this.nextAddress = h.jumpTo, this.abruptCompletion_ = null) : this.nextAddress = this.finallyAddress_;
      } else this.nextAddress = e;
    };
    $jscomp.generator.Context.prototype.leaveFinallyBlock = $jscomp.generator.Context.prototype.leaveFinallyBlock;
    $jscomp.generator.Context.prototype.forIn = function(e) {
      return new $jscomp.generator.Context.PropertyIterator(e);
    };
    $jscomp.generator.Context.prototype.forIn = $jscomp.generator.Context.prototype.forIn;
    $jscomp.generator.Context.PropertyIterator = function(e) {
      this.object_ = e;
      this.properties_ = [];
      for (var h in e) this.properties_.push(h);
      this.properties_.reverse();
    };
    $jscomp.generator.Context.PropertyIterator.prototype.getNext = function() {
      for (; this.properties_.length > 0; ) {
        var e = this.properties_.pop();
        if (e in this.object_) return e;
      }
      return null;
    };
    $jscomp.generator.Context.PropertyIterator.prototype.getNext = $jscomp.generator.Context.PropertyIterator.prototype.getNext;
    $jscomp.generator.Engine_ = function(e) {
      this.context_ = new $jscomp.generator.Context();
      this.program_ = e;
    };
    $jscomp.generator.Engine_.prototype.next_ = function(e) {
      this.context_.start_();
      if (this.context_.yieldAllIterator_) return this.yieldAllStep_(this.context_.yieldAllIterator_.next, e, this.context_.next_);
      this.context_.next_(e);
      return this.nextStep_();
    };
    $jscomp.generator.Engine_.prototype.return_ = function(e) {
      this.context_.start_();
      var h = this.context_.yieldAllIterator_;
      if (h) return this.yieldAllStep_("return" in h ? h["return"] : function(n) {
        return { value: n, done: true };
      }, e, this.context_.return);
      this.context_.return(e);
      return this.nextStep_();
    };
    $jscomp.generator.Engine_.prototype.throw_ = function(e) {
      this.context_.start_();
      if (this.context_.yieldAllIterator_) return this.yieldAllStep_(this.context_.yieldAllIterator_["throw"], e, this.context_.next_);
      this.context_.throw_(e);
      return this.nextStep_();
    };
    $jscomp.generator.Engine_.prototype.yieldAllStep_ = function(e, h, n) {
      try {
        var r = e.call(this.context_.yieldAllIterator_, h);
        $jscomp.generator.ensureIteratorResultIsObject_(r);
        if (!r.done) return this.context_.stop_(), r;
        var m = r.value;
      } catch (u) {
        return this.context_.yieldAllIterator_ = null, this.context_.throw_(u), this.nextStep_();
      }
      this.context_.yieldAllIterator_ = null;
      n.call(this.context_, m);
      return this.nextStep_();
    };
    $jscomp.generator.Engine_.prototype.nextStep_ = function() {
      for (; this.context_.nextAddress; ) try {
        var e = this.program_(this.context_);
        if (e) return this.context_.stop_(), { value: e.value, done: false };
      } catch (h) {
        this.context_.yieldResult = void 0, this.context_.throw_(h);
      }
      this.context_.stop_();
      if (this.context_.abruptCompletion_) {
        e = this.context_.abruptCompletion_;
        this.context_.abruptCompletion_ = null;
        if (e.isException) throw e.exception;
        return { value: e.return, done: true };
      }
      return { value: void 0, done: true };
    };
    $jscomp.generator.Generator_ = function(e) {
      this.next = function(h) {
        return e.next_(h);
      };
      this.throw = function(h) {
        return e.throw_(h);
      };
      this.return = function(h) {
        return e.return_(h);
      };
      this[Symbol.iterator] = function() {
        return this;
      };
    };
    $jscomp.generator.createGenerator = function(e, h) {
      h = new $jscomp.generator.Generator_(new $jscomp.generator.Engine_(h));
      $jscomp.setPrototypeOf && e.prototype && $jscomp.setPrototypeOf(h, e.prototype);
      return h;
    };
    $jscomp.asyncExecutePromiseGenerator = function(e) {
      function h(r) {
        return e.next(r);
      }
      function n(r) {
        return e.throw(r);
      }
      return new Promise(function(r, m) {
        function u(k) {
          k.done ? r(k.value) : Promise.resolve(k.value).then(h, n).then(u, m);
        }
        u(e.next());
      });
    };
    $jscomp.asyncExecutePromiseGeneratorFunction = function(e) {
      return $jscomp.asyncExecutePromiseGenerator(e());
    };
    $jscomp.asyncExecutePromiseGeneratorProgram = function(e) {
      return $jscomp.asyncExecutePromiseGenerator(new $jscomp.generator.Generator_(new $jscomp.generator.Engine_(e)));
    };
    $jscomp.polyfill("globalThis", function(e) {
      return e || $jscomp.global;
    }, "es_2020", "es3");
    $jscomp.polyfill("Reflect", function(e) {
      return e ? e : {};
    }, "es6", "es3");
    $jscomp.polyfill("Reflect.construct", function(e) {
      return $jscomp.construct;
    }, "es6", "es3");
    $jscomp.polyfill("Reflect.setPrototypeOf", function(e) {
      if (e) return e;
      if ($jscomp.setPrototypeOf) {
        var h = $jscomp.setPrototypeOf;
        return function(n, r) {
          try {
            return h(n, r), true;
          } catch (m) {
            return false;
          }
        };
      }
      return null;
    }, "es6", "es5");
    $jscomp.initSymbol = function() {
    };
    $jscomp.polyfill("Symbol", function(e) {
      if (e) return e;
      var h = function(u, k) {
        this.$jscomp$symbol$id_ = u;
        $jscomp.defineProperty(this, "description", { configurable: true, writable: true, value: k });
      };
      h.prototype.toString = function() {
        return this.$jscomp$symbol$id_;
      };
      var n = "jscomp_symbol_" + (Math.random() * 1e9 >>> 0) + "_", r = 0, m = function(u) {
        if (this instanceof m) throw new TypeError("Symbol is not a constructor");
        return new h(n + (u || "") + "_" + r++, u);
      };
      return m;
    }, "es6", "es3");
    $jscomp.polyfill("Symbol.iterator", function(e) {
      if (e) return e;
      e = /* @__PURE__ */ Symbol("Symbol.iterator");
      $jscomp.defineProperty(Array.prototype, e, { configurable: true, writable: true, value: function() {
        return $jscomp.iteratorPrototype($jscomp.arrayIteratorImpl(this));
      } });
      return e;
    }, "es6", "es3");
    $jscomp.iteratorPrototype = function(e) {
      e = { next: e };
      e[Symbol.iterator] = function() {
        return this;
      };
      return e;
    };
    $jscomp.polyfill("Promise", function(e) {
      function h() {
        this.batch_ = null;
      }
      function n(k) {
        return k instanceof m ? k : new m(function(p, v) {
          p(k);
        });
      }
      if (e && (!($jscomp.FORCE_POLYFILL_PROMISE || $jscomp.FORCE_POLYFILL_PROMISE_WHEN_NO_UNHANDLED_REJECTION && typeof $jscomp.global.PromiseRejectionEvent === "undefined") || !$jscomp.global.Promise || $jscomp.global.Promise.toString().indexOf("[native code]") === -1)) return e;
      h.prototype.asyncExecute = function(k) {
        if (this.batch_ == null) {
          this.batch_ = [];
          var p = this;
          this.asyncExecuteFunction(function() {
            p.executeBatch_();
          });
        }
        this.batch_.push(k);
      };
      var r = $jscomp.global.setTimeout;
      h.prototype.asyncExecuteFunction = function(k) {
        r(k, 0);
      };
      h.prototype.executeBatch_ = function() {
        for (; this.batch_ && this.batch_.length; ) {
          var k = this.batch_;
          this.batch_ = [];
          for (var p = 0; p < k.length; ++p) {
            var v = k[p];
            k[p] = null;
            try {
              v();
            } catch (w) {
              this.asyncThrow_(w);
            }
          }
        }
        this.batch_ = null;
      };
      h.prototype.asyncThrow_ = function(k) {
        this.asyncExecuteFunction(function() {
          throw k;
        });
      };
      var m = function(k) {
        this.state_ = 0;
        this.result_ = void 0;
        this.onSettledCallbacks_ = [];
        this.isRejectionHandled_ = false;
        var p = this.createResolveAndReject_();
        try {
          k(p.resolve, p.reject);
        } catch (v) {
          p.reject(v);
        }
      };
      m.prototype.createResolveAndReject_ = function() {
        function k(w) {
          return function(z) {
            v || (v = true, w.call(p, z));
          };
        }
        var p = this, v = false;
        return { resolve: k(this.resolveTo_), reject: k(this.reject_) };
      };
      m.prototype.resolveTo_ = function(k) {
        if (k === this) this.reject_(new TypeError("A Promise cannot resolve to itself"));
        else if (k instanceof m) this.settleSameAsPromise_(k);
        else {
          a: switch (typeof k) {
            case "object":
              var p = k != null;
              break a;
            case "function":
              p = true;
              break a;
            default:
              p = false;
          }
          p ? this.resolveToNonPromiseObj_(k) : this.fulfill_(k);
        }
      };
      m.prototype.resolveToNonPromiseObj_ = function(k) {
        var p = void 0;
        try {
          p = k.then;
        } catch (v) {
          this.reject_(v);
          return;
        }
        typeof p == "function" ? this.settleSameAsThenable_(p, k) : this.fulfill_(k);
      };
      m.prototype.reject_ = function(k) {
        this.settle_(2, k);
      };
      m.prototype.fulfill_ = function(k) {
        this.settle_(1, k);
      };
      m.prototype.settle_ = function(k, p) {
        if (this.state_ != 0) throw Error("Cannot settle(" + k + ", " + p + "): Promise already settled in state" + this.state_);
        this.state_ = k;
        this.result_ = p;
        this.state_ === 2 && this.scheduleUnhandledRejectionCheck_();
        this.executeOnSettledCallbacks_();
      };
      m.prototype.scheduleUnhandledRejectionCheck_ = function() {
        var k = this;
        r(function() {
          if (k.notifyUnhandledRejection_()) {
            var p = $jscomp.global.console;
            typeof p !== "undefined" && p.error(k.result_);
          }
        }, 1);
      };
      m.prototype.notifyUnhandledRejection_ = function() {
        if (this.isRejectionHandled_) return false;
        var k = $jscomp.global.CustomEvent, p = $jscomp.global.Event, v = $jscomp.global.dispatchEvent;
        if (typeof v === "undefined") return true;
        typeof k === "function" ? k = new k("unhandledrejection", { cancelable: true }) : typeof p === "function" ? k = new p("unhandledrejection", { cancelable: true }) : (k = $jscomp.global.document.createEvent("CustomEvent"), k.initCustomEvent("unhandledrejection", false, true, k));
        k.promise = this;
        k.reason = this.result_;
        return v(k);
      };
      m.prototype.executeOnSettledCallbacks_ = function() {
        if (this.onSettledCallbacks_ != null) {
          for (var k = 0; k < this.onSettledCallbacks_.length; ++k) u.asyncExecute(this.onSettledCallbacks_[k]);
          this.onSettledCallbacks_ = null;
        }
      };
      var u = new h();
      m.prototype.settleSameAsPromise_ = function(k) {
        var p = this.createResolveAndReject_();
        k.callWhenSettled_(p.resolve, p.reject);
      };
      m.prototype.settleSameAsThenable_ = function(k, p) {
        var v = this.createResolveAndReject_();
        try {
          k.call(p, v.resolve, v.reject);
        } catch (w) {
          v.reject(w);
        }
      };
      m.prototype.then = function(k, p) {
        function v(y, x) {
          return typeof y == "function" ? function(D) {
            try {
              w(y(D));
            } catch (F) {
              z(F);
            }
          } : x;
        }
        var w, z, A = new m(function(y, x) {
          w = y;
          z = x;
        });
        this.callWhenSettled_(v(k, w), v(p, z));
        return A;
      };
      m.prototype.catch = function(k) {
        return this.then(void 0, k);
      };
      m.prototype.callWhenSettled_ = function(k, p) {
        function v() {
          switch (w.state_) {
            case 1:
              k(w.result_);
              break;
            case 2:
              p(w.result_);
              break;
            default:
              throw Error("Unexpected state: " + w.state_);
          }
        }
        var w = this;
        this.onSettledCallbacks_ == null ? u.asyncExecute(v) : this.onSettledCallbacks_.push(v);
        this.isRejectionHandled_ = true;
      };
      m.resolve = n;
      m.reject = function(k) {
        return new m(function(p, v) {
          v(k);
        });
      };
      m.race = function(k) {
        return new m(function(p, v) {
          for (var w = $jscomp.makeIterator(k), z = w.next(); !z.done; z = w.next()) n(z.value).callWhenSettled_(p, v);
        });
      };
      m.all = function(k) {
        var p = $jscomp.makeIterator(k), v = p.next();
        return v.done ? n([]) : new m(function(w, z) {
          function A(D) {
            return function(F) {
              y[D] = F;
              x--;
              x == 0 && w(y);
            };
          }
          var y = [], x = 0;
          do
            y.push(void 0), x++, n(v.value).callWhenSettled_(A(y.length - 1), z), v = p.next();
          while (!v.done);
        });
      };
      return m;
    }, "es6", "es3");
    $jscomp.checkStringArgs = function(e, h, n) {
      if (e == null) throw new TypeError("The 'this' value for String.prototype." + n + " must not be null or undefined");
      if (h instanceof RegExp) throw new TypeError("First argument to String.prototype." + n + " must not be a regular expression");
      return e + "";
    };
    $jscomp.polyfill("String.prototype.startsWith", function(e) {
      return e ? e : function(h, n) {
        var r = $jscomp.checkStringArgs(this, h, "startsWith");
        h += "";
        var m = r.length, u = h.length;
        n = Math.max(0, Math.min(n | 0, r.length));
        for (var k = 0; k < u && n < m; ) if (r[n++] != h[k++]) return false;
        return k >= u;
      };
    }, "es6", "es3");
    $jscomp.polyfill("String.prototype.codePointAt", function(e) {
      return e ? e : function(h) {
        var n = $jscomp.checkStringArgs(this, null, "codePointAt"), r = n.length;
        h = Number(h) || 0;
        if (h >= 0 && h < r) {
          h |= 0;
          var m = n.charCodeAt(h);
          if (m < 55296 || m > 56319 || h + 1 === r) return m;
          h = n.charCodeAt(h + 1);
          return h < 56320 || h > 57343 ? m : (m - 55296) * 1024 + h + 9216;
        }
      };
    }, "es6", "es3");
    var DracoEncoderModule = (function() {
      var e, h, n = (e = globalThis.document) == null ? void 0 : (h = e.currentScript) == null ? void 0 : h.src;
      return function(r) {
        function m(l) {
          l && typeof l === "object" && (l = l.ptr);
          this.ptr = ra(l);
          E(m)[this.ptr] = this;
        }
        function u() {
          this.ptr = sa();
          E(u)[this.ptr] = this;
        }
        function k() {
          this.ptr = ta();
          E(k)[this.ptr] = this;
        }
        function p() {
          this.ptr = ua();
          E(p)[this.ptr] = this;
        }
        function v() {
          this.ptr = va();
          E(v)[this.ptr] = this;
        }
        function w() {
          this.ptr = wa();
          E(w)[this.ptr] = this;
        }
        function z() {
          this.ptr = xa();
          E(z)[this.ptr] = this;
        }
        function A() {
          this.ptr = ya();
          E(A)[this.ptr] = this;
        }
        function y() {
          this.ptr = za();
          E(y)[this.ptr] = this;
        }
        function x() {
          this.ptr = Aa();
          E(x)[this.ptr] = this;
        }
        function D() {
          this.ptr = Ba();
          E(D)[this.ptr] = this;
        }
        function F() {
          throw "cannot construct a VoidPtr, no constructor in IDL";
        }
        function N(l) {
          if (typeof l === "object") {
            for (var a = t.alloc(l, ca), b = a / 4, c = 0; c < l.length; c++) ca[b + c] = l[c];
            return a;
          }
          return l;
        }
        function I(l) {
          if (typeof l === "object") {
            for (var a = t.alloc(l, da), b = a / 4, c = 0; c < l.length; c++) da[b + c] = l[c];
            return a;
          }
          return l;
        }
        function S(l) {
          if (typeof l === "object") {
            for (var a = t.alloc(l, ea), b = a / 2, c = 0; c < l.length; c++) ea[b + c] = l[c];
            return a;
          }
          return l;
        }
        function T(l) {
          if (typeof l === "object") {
            for (var a = t.alloc(l, H), b = 0; b < l.length; b++) H[a + b] = l[b];
            return a;
          }
          return l;
        }
        function O(l) {
          if (typeof l === "string") {
            l = Ca(l);
            for (var a = t.alloc(l, H), b = 0; b < l.length; b++) H[a + b] = l[b];
            return a;
          }
          return l;
        }
        function Ac(l) {
          return l.__class__;
        }
        function Bc(l) {
          return l.ptr;
        }
        function Cc(l, a) {
          return l.ptr === a.ptr;
        }
        function Dc(l) {
          if (!l.__destroy__) throw "Error: Cannot destroy object. (Did you create it yourself?)";
          l.__destroy__();
          delete E(l.__class__)[l.ptr];
        }
        function Ec(l, a) {
          return fa(l.ptr, a);
        }
        function fa(l, a) {
          var b = E(a), c = b[l];
          if (c) return c;
          c = Object.create((a || B).prototype);
          c.ptr = l;
          return b[l] = c;
        }
        function E(l) {
          return (l || B).__cache__;
        }
        function B() {
        }
        function Fc() {
          var l, a, b;
          return (0, $jscomp.asyncExecutePromiseGeneratorProgram)(function(c) {
            if (c.getNextAddressJsc() == 1) {
              Gc();
              l = f.setStatus;
              if (!l) return c.jumpTo(2);
              l("Running...");
              return c.yield(new Promise(function(g) {
                return setTimeout(g, 1);
              }), 3);
            }
            c.getNextAddressJsc() != 2 && setTimeout(l, 1, "");
            if (ha) return c.return();
            ia = true;
            U(ja);
            V.e();
            (b = (a = f).onRuntimeInitialized) == null || b.call(a);
            Hc();
            c.jumpToEnd();
          });
        }
        function Ic() {
          function l(d) {
            d = V = d.exports;
            f._webidl_free = d.f;
            f._free = d.g;
            f._webidl_malloc = d.h;
            f._malloc = d.i;
            Da = f._emscripten_bind_VoidPtr___destroy___0 = d.j;
            Ba = f._emscripten_bind_GeometryAttribute_GeometryAttribute_0 = d.k;
            Ea = f._emscripten_bind_GeometryAttribute___destroy___0 = d.l;
            Aa = f._emscripten_bind_PointAttribute_PointAttribute_0 = d.m;
            Fa = f._emscripten_bind_PointAttribute_size_0 = d.n;
            Ga = f._emscripten_bind_PointAttribute_attribute_type_0 = d.o;
            Ha = f._emscripten_bind_PointAttribute_data_type_0 = d.p;
            Ia = f._emscripten_bind_PointAttribute_num_components_0 = d.q;
            Ja = f._emscripten_bind_PointAttribute_normalized_0 = d.r;
            Ka = f._emscripten_bind_PointAttribute_byte_stride_0 = d.s;
            La = f._emscripten_bind_PointAttribute_byte_offset_0 = d.t;
            Ma = f._emscripten_bind_PointAttribute_unique_id_0 = d.u;
            Na = f._emscripten_bind_PointAttribute___destroy___0 = d.v;
            za = f._emscripten_bind_PointCloud_PointCloud_0 = d.w;
            Oa = f._emscripten_bind_PointCloud_num_attributes_0 = d.x;
            Pa = f._emscripten_bind_PointCloud_num_points_0 = d.y;
            Qa = f._emscripten_bind_PointCloud___destroy___0 = d.z;
            ya = f._emscripten_bind_Mesh_Mesh_0 = d.A;
            Ra = f._emscripten_bind_Mesh_num_faces_0 = d.B;
            Sa = f._emscripten_bind_Mesh_num_attributes_0 = d.C;
            Ta = f._emscripten_bind_Mesh_num_points_0 = d.D;
            Ua = f._emscripten_bind_Mesh_set_num_points_1 = d.E;
            Va = f._emscripten_bind_Mesh___destroy___0 = d.F;
            xa = f._emscripten_bind_Metadata_Metadata_0 = d.G;
            Wa = f._emscripten_bind_Metadata___destroy___0 = d.H;
            wa = f._emscripten_bind_DracoInt8Array_DracoInt8Array_0 = d.I;
            Xa = f._emscripten_bind_DracoInt8Array_GetValue_1 = d.J;
            Ya = f._emscripten_bind_DracoInt8Array_size_0 = d.K;
            Za = f._emscripten_bind_DracoInt8Array___destroy___0 = d.L;
            va = f._emscripten_bind_MetadataBuilder_MetadataBuilder_0 = d.M;
            $a = f._emscripten_bind_MetadataBuilder_AddStringEntry_3 = d.N;
            ab = f._emscripten_bind_MetadataBuilder_AddIntEntry_3 = d.O;
            bb = f._emscripten_bind_MetadataBuilder_AddIntEntryArray_4 = d.P;
            cb = f._emscripten_bind_MetadataBuilder_AddDoubleEntry_3 = d.Q;
            db = f._emscripten_bind_MetadataBuilder___destroy___0 = d.R;
            ua = f._emscripten_bind_PointCloudBuilder_PointCloudBuilder_0 = d.S;
            eb = f._emscripten_bind_PointCloudBuilder_AddFloatAttribute_5 = d.T;
            fb = f._emscripten_bind_PointCloudBuilder_AddInt8Attribute_5 = d.U;
            gb = f._emscripten_bind_PointCloudBuilder_AddUInt8Attribute_5 = d.V;
            hb = f._emscripten_bind_PointCloudBuilder_AddInt16Attribute_5 = d.W;
            ib = f._emscripten_bind_PointCloudBuilder_AddUInt16Attribute_5 = d.X;
            jb = f._emscripten_bind_PointCloudBuilder_AddInt32Attribute_5 = d.Y;
            kb = f._emscripten_bind_PointCloudBuilder_AddUInt32Attribute_5 = d.Z;
            lb = f._emscripten_bind_PointCloudBuilder_AddMetadata_2 = d._;
            mb = f._emscripten_bind_PointCloudBuilder_SetMetadataForAttribute_3 = d.$;
            nb = f._emscripten_bind_PointCloudBuilder_SetNormalizedFlagForAttribute_3 = d.aa;
            ob = f._emscripten_bind_PointCloudBuilder___destroy___0 = d.ba;
            ta = f._emscripten_bind_MeshBuilder_MeshBuilder_0 = d.ca;
            pb = f._emscripten_bind_MeshBuilder_AddFacesToMesh_3 = d.da;
            qb = f._emscripten_bind_MeshBuilder_AddFloatAttributeToMesh_5 = d.ea;
            rb = f._emscripten_bind_MeshBuilder_AddInt32AttributeToMesh_5 = d.fa;
            sb = f._emscripten_bind_MeshBuilder_AddMetadataToMesh_2 = d.ga;
            tb = f._emscripten_bind_MeshBuilder_AddFloatAttribute_5 = d.ha;
            ub = f._emscripten_bind_MeshBuilder_AddInt8Attribute_5 = d.ia;
            vb = f._emscripten_bind_MeshBuilder_AddUInt8Attribute_5 = d.ja;
            wb = f._emscripten_bind_MeshBuilder_AddInt16Attribute_5 = d.ka;
            xb = f._emscripten_bind_MeshBuilder_AddUInt16Attribute_5 = d.la;
            yb = f._emscripten_bind_MeshBuilder_AddInt32Attribute_5 = d.ma;
            zb = f._emscripten_bind_MeshBuilder_AddUInt32Attribute_5 = d.na;
            Ab = f._emscripten_bind_MeshBuilder_AddMetadata_2 = d.oa;
            Bb = f._emscripten_bind_MeshBuilder_SetMetadataForAttribute_3 = d.pa;
            Cb = f._emscripten_bind_MeshBuilder_SetNormalizedFlagForAttribute_3 = d.qa;
            Db = f._emscripten_bind_MeshBuilder___destroy___0 = d.ra;
            sa = f._emscripten_bind_Encoder_Encoder_0 = d.sa;
            Eb = f._emscripten_bind_Encoder_SetEncodingMethod_1 = d.ta;
            Fb = f._emscripten_bind_Encoder_SetAttributeQuantization_2 = d.ua;
            Gb = f._emscripten_bind_Encoder_SetAttributeExplicitQuantization_5 = d.va;
            Hb = f._emscripten_bind_Encoder_SetSpeedOptions_2 = d.wa;
            Ib = f._emscripten_bind_Encoder_SetTrackEncodedProperties_1 = d.xa;
            Jb = f._emscripten_bind_Encoder_EncodeMeshToDracoBuffer_2 = d.ya;
            Kb = f._emscripten_bind_Encoder_EncodePointCloudToDracoBuffer_3 = d.za;
            Lb = f._emscripten_bind_Encoder_GetNumberOfEncodedPoints_0 = d.Aa;
            Mb = f._emscripten_bind_Encoder_GetNumberOfEncodedFaces_0 = d.Ba;
            Nb = f._emscripten_bind_Encoder___destroy___0 = d.Ca;
            ra = f._emscripten_bind_ExpertEncoder_ExpertEncoder_1 = d.Da;
            Ob = f._emscripten_bind_ExpertEncoder_SetEncodingMethod_1 = d.Ea;
            Pb = f._emscripten_bind_ExpertEncoder_SetAttributeQuantization_2 = d.Fa;
            Qb = f._emscripten_bind_ExpertEncoder_SetAttributeExplicitQuantization_5 = d.Ga;
            Rb = f._emscripten_bind_ExpertEncoder_SetSpeedOptions_2 = d.Ha;
            Sb = f._emscripten_bind_ExpertEncoder_SetTrackEncodedProperties_1 = d.Ia;
            Tb = f._emscripten_bind_ExpertEncoder_EncodeToDracoBuffer_2 = d.Ja;
            Ub = f._emscripten_bind_ExpertEncoder_GetNumberOfEncodedPoints_0 = d.Ka;
            Vb = f._emscripten_bind_ExpertEncoder_GetNumberOfEncodedFaces_0 = d.La;
            Wb = f._emscripten_bind_ExpertEncoder___destroy___0 = d.Ma;
            Xb = f._emscripten_enum_draco_GeometryAttribute_Type_INVALID = d.Na;
            Yb = f._emscripten_enum_draco_GeometryAttribute_Type_POSITION = d.Oa;
            Zb = f._emscripten_enum_draco_GeometryAttribute_Type_NORMAL = d.Pa;
            $b = f._emscripten_enum_draco_GeometryAttribute_Type_COLOR = d.Qa;
            ac = f._emscripten_enum_draco_GeometryAttribute_Type_TEX_COORD = d.Ra;
            bc = f._emscripten_enum_draco_GeometryAttribute_Type_GENERIC = d.Sa;
            cc = f._emscripten_enum_draco_EncodedGeometryType_INVALID_GEOMETRY_TYPE = d.Ta;
            dc = f._emscripten_enum_draco_EncodedGeometryType_POINT_CLOUD = d.Ua;
            ec = f._emscripten_enum_draco_EncodedGeometryType_TRIANGULAR_MESH = d.Va;
            fc = f._emscripten_enum_draco_MeshEncoderMethod_MESH_SEQUENTIAL_ENCODING = d.Wa;
            hc = f._emscripten_enum_draco_MeshEncoderMethod_MESH_EDGEBREAKER_ENCODING = d.Xa;
            W = d.d;
            ic();
            return V;
          }
          var a, b, c, g;
          return (0, $jscomp.asyncExecutePromiseGeneratorProgram)(function(d) {
            if (d.getNextAddressJsc() == 1) {
              a = { a: jc };
              if (b = f.instantiateWasm) return d.return(new Promise(function(q) {
                b(a, function(C) {
                  return q(l(C));
                });
              }));
              X != null || (X = Jc("draco_encoder.wasm"));
              return d.yield(Kc(P, X, a), 2);
            }
            c = d.getYieldResultJsc();
            g = l(c.instance);
            return d.return(g);
          });
        }
        function Kc(l, a, b) {
          var c, g, d;
          return (0, $jscomp.asyncExecutePromiseGeneratorProgram)(function(q) {
            switch (q.getNextAddressJsc()) {
              case 1:
                if (l || Q(a) || ka) {
                  q.jumpTo(2);
                  break;
                }
                q.setCatchFinallyBlocks(3);
                c = fetch(a, { credentials: "same-origin" });
                return q.yield(WebAssembly.instantiateStreaming(c, b), 5);
              case 5:
                return g = q.getYieldResultJsc(), q.return(g);
              case 3:
                d = q.enterCatchBlock(), K("wasm streaming compile failed: " + d), K("falling back to ArrayBuffer instantiation");
              case 2:
                return q.return(Lc(a, b));
            }
          });
        }
        function Lc(l, a) {
          var b, c, g;
          return (0, $jscomp.asyncExecutePromiseGeneratorProgram)(function(d) {
            switch (d.getNextAddressJsc()) {
              case 1:
                return d.setCatchFinallyBlocks(2), d.yield(Mc(l), 4);
              case 4:
                return b = d.getYieldResultJsc(), d.yield(WebAssembly.instantiate(b, a), 5);
              case 5:
                return c = d.getYieldResultJsc(), d.return(c);
              case 2:
                g = d.enterCatchBlock(), K("failed to asynchronously prepare wasm: " + g), L(g), d.jumpToEnd();
            }
          });
        }
        function Mc(l) {
          var a;
          return (0, $jscomp.asyncExecutePromiseGeneratorProgram)(function(b) {
            switch (b.getNextAddressJsc()) {
              case 1:
                if (P) {
                  b.jumpTo(2);
                  break;
                }
                b.setCatchFinallyBlocks(3);
                return b.yield(la(l), 5);
              case 5:
                return a = b.getYieldResultJsc(), b.return(new Uint8Array(a));
              case 3:
                b.enterCatchBlock();
              case 2:
                var c = b.return;
                if (l == X && P) var g = new Uint8Array(P);
                else if (Y) g = Y(l);
                else throw "both async and sync fetching of the wasm failed";
                return c.call(b, g);
            }
          });
        }
        function L(l) {
          var a, b;
          (b = (a = f).onAbort) == null || b.call(a, l);
          l = "Aborted(" + l + ")";
          K(l);
          ha = true;
          throw new WebAssembly.RuntimeError(l + ". Build with -sASSERTIONS for more info.");
        }
        function Hc() {
          var l = f.postRun;
          l && (typeof l == "function" && (l = [l]), Z.push.apply(Z, (0, $jscomp.arrayFromIterable)(l)));
          U(Z);
        }
        function Gc() {
          var l = f.preRun;
          l && (typeof l == "function" && (l = [l]), aa.push.apply(aa, (0, $jscomp.arrayFromIterable)(l)));
          U(aa);
        }
        function ic() {
          var l, a;
          ((l = H) == null ? 0 : (a = l.buffer) == null ? 0 : a.resizable) || (l = W.buffer, f.HEAP8 = H = new Int8Array(l), f.HEAP16 = ea = new Int16Array(l), f.HEAPU8 = kc = new Uint8Array(l), f.HEAPU16 = new Uint16Array(l), f.HEAP32 = da = new Int32Array(l), f.HEAPU32 = J = new Uint32Array(l), f.HEAPF32 = ca = new Float32Array(l), f.HEAPF64 = new Float64Array(l));
        }
        function Jc(l) {
          return f.locateFile ? f.locateFile(l, R) : R + l;
        }
        function Nc(l) {
          if (typeof l !== "string") return false;
          l = l.split(".");
          return l.length < 2 || l.length > 3 ? false : l[0] == 1 && l[1] >= 0 && l[1] <= 5 ? true : l[0] != 0 || l[1] > 10 ? false : true;
        }
        r = r === void 0 ? {} : r;
        var f, lc, ba, mc, nc, oc, ka, ma, na, R, la, Y, oa, K, P, ha, Q, pa, pc, ia, X, H, U, Z, aa, J, G, qc, rc, sc, tc, uc, qa, vc, kc, wc, xc, yc, Ca, ja, zc, ea, da, ca, M, Da, Ba, Ea, Aa, Fa, Ga, Ha, Ia, Ja, Ka, La, Ma, Na, za, Oa, Pa, Qa, ya, Ra, Sa, Ta, Ua, Va, xa, Wa, wa, Xa, Ya, Za, va, $a, ab, bb, cb, db, ua, eb, fb, gb, hb, ib, jb, kb, lb, mb, nb, ob, ta, pb, qb, rb, sb, tb, ub, vb, wb, xb, yb, zb, Ab, Bb, Cb, Db, sa, Eb, Fb, Gb, Hb, Ib, Jb, Kb, Lb, Mb, Nb, ra, Ob, Pb, Qb, Rb, Sb, Tb, Ub, Vb, Wb, Xb, Yb, Zb, $b, ac, bc, cc, dc, ec, fc, hc, W, jc, V, t;
        return (0, $jscomp.asyncExecutePromiseGeneratorProgram)(function(l) {
          if (l.getNextAddressJsc() == 1) {
            f = r;
            lc = !!globalThis.window;
            ba = !!globalThis.WorkerGlobalScope;
            ka = ((mc = globalThis.process) == null ? void 0 : (nc = mc.versions) == null ? void 0 : nc.node) && ((oc = globalThis.process) == null ? void 0 : oc.type) != "renderer";
            na = ma = false;
            f.onRuntimeInitialized = function() {
              ma = true;
              if (na && typeof f.onModuleLoaded === "function") f.onModuleLoaded(f);
            };
            f.onModuleParsed = function() {
              na = true;
              if (ma && typeof f.onModuleLoaded === "function") f.onModuleLoaded(f);
            };
            f.isVersionSupported = Nc;
            typeof __filename != "undefined" ? n = __filename : ba && (n = self.location.href);
            R = "";
            if (ka) oa = require("node:fs"), R = __dirname + "/", Y = function(a) {
              a = Q(a) ? new URL(a) : a;
              return oa.readFileSync(a);
            }, la = function(a, b) {
              b = b === void 0 ? true : b;
              var c;
              return (0, $jscomp.asyncExecutePromiseGeneratorProgram)(function(g) {
                a = Q(a) ? new URL(a) : a;
                c = oa.readFileSync(a, b ? void 0 : "utf8");
                return g.return(c);
              });
            }, process.argv.length > 1 && process.argv[1].replace(
              /\\/g,
              "/"
            ), process.argv.slice(2);
            else if (lc || ba) {
              try {
                R = new URL(".", n).href;
              } catch (a) {
              }
              ba && (Y = function(a) {
                var b = new XMLHttpRequest();
                b.open("GET", a, false);
                b.responseType = "arraybuffer";
                b.send(null);
                return new Uint8Array(b.response);
              });
              la = function(a) {
                var b;
                return (0, $jscomp.asyncExecutePromiseGeneratorProgram)(function(c) {
                  if (c.getNextAddressJsc() == 1) return Q(a) ? c.return(new Promise(function(g, d) {
                    var q = new XMLHttpRequest();
                    q.open("GET", a, true);
                    q.responseType = "arraybuffer";
                    q.onload = function() {
                      q.status == 200 || q.status == 0 && q.response ? g(q.response) : d(q.status);
                    };
                    q.onerror = d;
                    q.send(null);
                  })) : c.yield(fetch(a, { credentials: "same-origin" }), 2);
                  b = c.getYieldResultJsc();
                  if (b.ok) return c.return(b.arrayBuffer());
                  throw Error(b.status + " : " + b.url);
                });
              };
            }
            console.log.bind(console);
            K = console.error.bind(console);
            ha = false;
            Q = function(a) {
              return a.startsWith("file://");
            };
            pa = function() {
            };
            pc = function() {
              return pa.apply(this, arguments) || this;
            };
            $jscomp.inherits(pc, pa);
            ia = false;
            U = function(a) {
              for (; a.length > 0; ) a.shift()(f);
            };
            Z = [];
            aa = [];
            G = function(a) {
              this.excPtr = a;
              this.ptr = a - 24;
            };
            G.prototype.set_type = function(a) {
              J[this.ptr + 4 >> 2] = a;
            };
            G.prototype.get_type = function() {
              return J[this.ptr + 4 >> 2];
            };
            G.prototype.set_destructor = function(a) {
              J[this.ptr + 8 >> 2] = a;
            };
            G.prototype.get_destructor = function() {
              return J[this.ptr + 8 >> 2];
            };
            G.prototype.set_caught = function(a) {
              H[this.ptr + 12] = a ? 1 : 0;
            };
            G.prototype.get_caught = function() {
              return H[this.ptr + 12] != 0;
            };
            G.prototype.set_rethrown = function(a) {
              H[this.ptr + 13] = a ? 1 : 0;
            };
            G.prototype.get_rethrown = function() {
              return H[this.ptr + 13] != 0;
            };
            G.prototype.init = function(a, b) {
              this.set_adjusted_ptr(0);
              this.set_type(a);
              this.set_destructor(b);
            };
            G.prototype.set_adjusted_ptr = function(a) {
              J[this.ptr + 16 >> 2] = a;
            };
            G.prototype.get_adjusted_ptr = function() {
              return J[this.ptr + 16 >> 2];
            };
            qc = 0;
            rc = function(a) {
              L();
            };
            sc = function(a, b, c) {
              new G(a).init(b, c);
              qc++;
              rc(a);
            };
            tc = function() {
              return L("");
            };
            uc = function() {
              return 2147483648;
            };
            qa = function(a, b) {
              return Math.ceil(a / b) * b;
            };
            vc = function(a) {
              var b = W.buffer.byteLength;
              try {
                return W.grow((a - b + 65535) / 65536 | 0), ic(), 1;
              } catch (c) {
              }
            };
            wc = function(a) {
              var b = kc.length;
              a >>>= 0;
              var c = uc();
              if (a > c) return false;
              for (var g = 1; g <= 4; g *= 2) {
                var d = b * (1 + 0.2 / g);
                d = Math.min(d, a + 100663296);
                d = Math.min(c, qa(Math.max(a, d), 65536));
                if (vc(d)) return true;
              }
              return false;
            };
            xc = function(a) {
              for (var b = 0, c = 0; c < a.length; ++c) {
                var g = a.charCodeAt(c);
                g <= 127 ? b++ : g <= 2047 ? b += 2 : g >= 55296 && g <= 57343 ? (b += 4, ++c) : b += 3;
              }
              return b;
            };
            yc = function(a, b, c, g) {
              if (!(g > 0)) return 0;
              var d = c;
              g = c + g - 1;
              for (var q = 0; q < a.length; ++q) {
                var C = a.codePointAt(q);
                if (C <= 127) {
                  if (c >= g) break;
                  b[c++] = C;
                } else if (C <= 2047) {
                  if (c + 1 >= g) break;
                  b[c++] = 192 | C >> 6;
                  b[c++] = 128 | C & 63;
                } else if (C <= 65535) {
                  if (c + 2 >= g) break;
                  b[c++] = 224 | C >> 12;
                  b[c++] = 128 | C >> 6 & 63;
                  b[c++] = 128 | C & 63;
                } else {
                  if (c + 3 >= g) break;
                  b[c++] = 240 | C >> 18;
                  b[c++] = 128 | C >> 12 & 63;
                  b[c++] = 128 | C >> 6 & 63;
                  b[c++] = 128 | C & 63;
                  q++;
                }
              }
              b[c] = 0;
              return c - d;
            };
            Ca = function(a, b, c) {
              c = c > 0 ? c : xc(a) + 1;
              c = Array(c);
              a = yc(a, c, 0, c.length);
              b && (c.length = a);
              return c;
            };
            globalThis.TextDecoder && new TextDecoder();
            ja = [];
            zc = function(a) {
              return ja.push(a);
            };
            f.printErr && (K = f.printErr);
            f.wasmBinary && (P = f.wasmBinary);
            if (M = f.preInit) for (typeof M == "function" && (f.preInit = M = [M]); M.length > 0; ) M.shift()();
            jc = { a: sc, c: tc, b: wc };
            return l.yield(Ic(), 2);
          }
          if (l.getNextAddressJsc() != 3) return V = l.getYieldResultJsc(), l.yield(Fc(), 3);
          B.prototype = Object.create(B.prototype);
          B.prototype.constructor = B;
          B.prototype.__class__ = B;
          B.__cache__ = {};
          f.WrapperObject = B;
          f.getCache = E;
          f.wrapPointer = fa;
          f.castObject = Ec;
          f.NULL = fa(0);
          f.destroy = Dc;
          f.compare = Cc;
          f.getPointer = Bc;
          f.getClass = Ac;
          t = { buffer: 0, size: 0, pos: 0, temps: [], needed: 0, prepare: function() {
            if (t.needed) {
              for (var a = 0; a < t.temps.length; a++) f._webidl_free(t.temps[a]);
              t.temps.length = 0;
              f._webidl_free(t.buffer);
              t.buffer = 0;
              t.size += t.needed;
              t.needed = 0;
            }
            t.buffer || (t.size += 128, t.buffer = f._webidl_malloc(t.size), t.buffer || L(void 0));
            t.pos = 0;
          }, alloc: function(a, b) {
            t.buffer || L(void 0);
            a = a.length * b.BYTES_PER_ELEMENT;
            a = qa(a, 8);
            t.pos + a >= t.size ? (a > 0 || L(void 0), t.needed += a, b = f._webidl_malloc(a), t.temps.push(b)) : (b = t.buffer + t.pos, t.pos += a);
            return b;
          } };
          F.prototype = Object.create(B.prototype);
          F.prototype.constructor = F;
          F.prototype.__class__ = F;
          F.__cache__ = {};
          f.VoidPtr = F;
          F.prototype.__destroy__ = F.prototype.__destroy__ = function() {
            Da(this.ptr);
          };
          D.prototype = Object.create(B.prototype);
          D.prototype.constructor = D;
          D.prototype.__class__ = D;
          D.__cache__ = {};
          f.GeometryAttribute = D;
          D.prototype.__destroy__ = D.prototype.__destroy__ = function() {
            Ea(this.ptr);
          };
          x.prototype = Object.create(B.prototype);
          x.prototype.constructor = x;
          x.prototype.__class__ = x;
          x.__cache__ = {};
          f.PointAttribute = x;
          x.prototype.size = x.prototype.size = function() {
            return Fa(this.ptr);
          };
          x.prototype.attribute_type = x.prototype.attribute_type = function() {
            return Ga(this.ptr);
          };
          x.prototype.data_type = x.prototype.data_type = function() {
            return Ha(this.ptr);
          };
          x.prototype.num_components = x.prototype.num_components = function() {
            return Ia(this.ptr);
          };
          x.prototype.normalized = x.prototype.normalized = function() {
            return !!Ja(this.ptr);
          };
          x.prototype.byte_stride = x.prototype.byte_stride = function() {
            return Ka(this.ptr);
          };
          x.prototype.byte_offset = x.prototype.byte_offset = function() {
            return La(this.ptr);
          };
          x.prototype.unique_id = x.prototype.unique_id = function() {
            return Ma(this.ptr);
          };
          x.prototype.__destroy__ = x.prototype.__destroy__ = function() {
            Na(this.ptr);
          };
          y.prototype = Object.create(B.prototype);
          y.prototype.constructor = y;
          y.prototype.__class__ = y;
          y.__cache__ = {};
          f.PointCloud = y;
          y.prototype.num_attributes = y.prototype.num_attributes = function() {
            return Oa(this.ptr);
          };
          y.prototype.num_points = y.prototype.num_points = function() {
            return Pa(this.ptr);
          };
          y.prototype.__destroy__ = y.prototype.__destroy__ = function() {
            Qa(this.ptr);
          };
          A.prototype = Object.create(B.prototype);
          A.prototype.constructor = A;
          A.prototype.__class__ = A;
          A.__cache__ = {};
          f.Mesh = A;
          A.prototype.num_faces = A.prototype.num_faces = function() {
            return Ra(this.ptr);
          };
          A.prototype.num_attributes = A.prototype.num_attributes = function() {
            return Sa(this.ptr);
          };
          A.prototype.num_points = A.prototype.num_points = function() {
            return Ta(this.ptr);
          };
          A.prototype.set_num_points = A.prototype.set_num_points = function(a) {
            var b = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            Ua(b, a);
          };
          A.prototype.__destroy__ = A.prototype.__destroy__ = function() {
            Va(this.ptr);
          };
          z.prototype = Object.create(B.prototype);
          z.prototype.constructor = z;
          z.prototype.__class__ = z;
          z.__cache__ = {};
          f.Metadata = z;
          z.prototype.__destroy__ = z.prototype.__destroy__ = function() {
            Wa(this.ptr);
          };
          w.prototype = Object.create(B.prototype);
          w.prototype.constructor = w;
          w.prototype.__class__ = w;
          w.__cache__ = {};
          f.DracoInt8Array = w;
          w.prototype.GetValue = w.prototype.GetValue = function(a) {
            var b = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            return Xa(b, a);
          };
          w.prototype.size = w.prototype.size = function() {
            return Ya(this.ptr);
          };
          w.prototype.__destroy__ = w.prototype.__destroy__ = function() {
            Za(this.ptr);
          };
          v.prototype = Object.create(B.prototype);
          v.prototype.constructor = v;
          v.prototype.__class__ = v;
          v.__cache__ = {};
          f.MetadataBuilder = v;
          v.prototype.AddStringEntry = v.prototype.AddStringEntry = function(a, b, c) {
            var g = this.ptr;
            t.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b = b && typeof b === "object" ? b.ptr : O(b);
            c = c && typeof c === "object" ? c.ptr : O(c);
            return !!$a(g, a, b, c);
          };
          v.prototype.AddIntEntry = v.prototype.AddIntEntry = function(a, b, c) {
            var g = this.ptr;
            t.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b = b && typeof b === "object" ? b.ptr : O(b);
            c && typeof c === "object" && (c = c.ptr);
            return !!ab(g, a, b, c);
          };
          v.prototype.AddIntEntryArray = v.prototype.AddIntEntryArray = function(a, b, c, g) {
            var d = this.ptr;
            t.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b = b && typeof b === "object" ? b.ptr : O(b);
            typeof c == "object" && (c = I(c));
            g && typeof g === "object" && (g = g.ptr);
            return !!bb(d, a, b, c, g);
          };
          v.prototype.AddDoubleEntry = v.prototype.AddDoubleEntry = function(a, b, c) {
            var g = this.ptr;
            t.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b = b && typeof b === "object" ? b.ptr : O(b);
            c && typeof c === "object" && (c = c.ptr);
            return !!cb(g, a, b, c);
          };
          v.prototype.__destroy__ = v.prototype.__destroy__ = function() {
            db(this.ptr);
          };
          p.prototype = Object.create(B.prototype);
          p.prototype.constructor = p;
          p.prototype.__class__ = p;
          p.__cache__ = {};
          f.PointCloudBuilder = p;
          p.prototype.AddFloatAttribute = p.prototype.AddFloatAttribute = function(a, b, c, g, d) {
            var q = this.ptr;
            t.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            c && typeof c === "object" && (c = c.ptr);
            g && typeof g === "object" && (g = g.ptr);
            typeof d == "object" && (d = N(d));
            return eb(q, a, b, c, g, d);
          };
          p.prototype.AddInt8Attribute = p.prototype.AddInt8Attribute = function(a, b, c, g, d) {
            var q = this.ptr;
            t.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            c && typeof c === "object" && (c = c.ptr);
            g && typeof g === "object" && (g = g.ptr);
            typeof d == "object" && (d = T(d));
            return fb(q, a, b, c, g, d);
          };
          p.prototype.AddUInt8Attribute = p.prototype.AddUInt8Attribute = function(a, b, c, g, d) {
            var q = this.ptr;
            t.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            c && typeof c === "object" && (c = c.ptr);
            g && typeof g === "object" && (g = g.ptr);
            typeof d == "object" && (d = T(d));
            return gb(q, a, b, c, g, d);
          };
          p.prototype.AddInt16Attribute = p.prototype.AddInt16Attribute = function(a, b, c, g, d) {
            var q = this.ptr;
            t.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            c && typeof c === "object" && (c = c.ptr);
            g && typeof g === "object" && (g = g.ptr);
            typeof d == "object" && (d = S(d));
            return hb(q, a, b, c, g, d);
          };
          p.prototype.AddUInt16Attribute = p.prototype.AddUInt16Attribute = function(a, b, c, g, d) {
            var q = this.ptr;
            t.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            c && typeof c === "object" && (c = c.ptr);
            g && typeof g === "object" && (g = g.ptr);
            typeof d == "object" && (d = S(d));
            return ib(q, a, b, c, g, d);
          };
          p.prototype.AddInt32Attribute = p.prototype.AddInt32Attribute = function(a, b, c, g, d) {
            var q = this.ptr;
            t.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            c && typeof c === "object" && (c = c.ptr);
            g && typeof g === "object" && (g = g.ptr);
            typeof d == "object" && (d = I(d));
            return jb(q, a, b, c, g, d);
          };
          p.prototype.AddUInt32Attribute = p.prototype.AddUInt32Attribute = function(a, b, c, g, d) {
            var q = this.ptr;
            t.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            c && typeof c === "object" && (c = c.ptr);
            g && typeof g === "object" && (g = g.ptr);
            typeof d == "object" && (d = I(d));
            return kb(q, a, b, c, g, d);
          };
          p.prototype.AddMetadata = p.prototype.AddMetadata = function(a, b) {
            var c = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            return !!lb(c, a, b);
          };
          p.prototype.SetMetadataForAttribute = p.prototype.SetMetadataForAttribute = function(a, b, c) {
            var g = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            c && typeof c === "object" && (c = c.ptr);
            return !!mb(g, a, b, c);
          };
          p.prototype.SetNormalizedFlagForAttribute = p.prototype.SetNormalizedFlagForAttribute = function(a, b, c) {
            var g = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            c && typeof c === "object" && (c = c.ptr);
            return !!nb(g, a, b, c);
          };
          p.prototype.__destroy__ = p.prototype.__destroy__ = function() {
            ob(this.ptr);
          };
          k.prototype = Object.create(B.prototype);
          k.prototype.constructor = k;
          k.prototype.__class__ = k;
          k.__cache__ = {};
          f.MeshBuilder = k;
          k.prototype.AddFacesToMesh = k.prototype.AddFacesToMesh = function(a, b, c) {
            var g = this.ptr;
            t.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            typeof c == "object" && (c = I(c));
            return !!pb(g, a, b, c);
          };
          k.prototype.AddFloatAttributeToMesh = k.prototype.AddFloatAttributeToMesh = function(a, b, c, g, d) {
            var q = this.ptr;
            t.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            c && typeof c === "object" && (c = c.ptr);
            g && typeof g === "object" && (g = g.ptr);
            typeof d == "object" && (d = N(d));
            return qb(q, a, b, c, g, d);
          };
          k.prototype.AddInt32AttributeToMesh = k.prototype.AddInt32AttributeToMesh = function(a, b, c, g, d) {
            var q = this.ptr;
            t.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            c && typeof c === "object" && (c = c.ptr);
            g && typeof g === "object" && (g = g.ptr);
            typeof d == "object" && (d = I(d));
            return rb(q, a, b, c, g, d);
          };
          k.prototype.AddMetadataToMesh = k.prototype.AddMetadataToMesh = function(a, b) {
            var c = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            return !!sb(c, a, b);
          };
          k.prototype.AddFloatAttribute = k.prototype.AddFloatAttribute = function(a, b, c, g, d) {
            var q = this.ptr;
            t.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            c && typeof c === "object" && (c = c.ptr);
            g && typeof g === "object" && (g = g.ptr);
            typeof d == "object" && (d = N(d));
            return tb(q, a, b, c, g, d);
          };
          k.prototype.AddInt8Attribute = k.prototype.AddInt8Attribute = function(a, b, c, g, d) {
            var q = this.ptr;
            t.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            c && typeof c === "object" && (c = c.ptr);
            g && typeof g === "object" && (g = g.ptr);
            typeof d == "object" && (d = T(d));
            return ub(q, a, b, c, g, d);
          };
          k.prototype.AddUInt8Attribute = k.prototype.AddUInt8Attribute = function(a, b, c, g, d) {
            var q = this.ptr;
            t.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            c && typeof c === "object" && (c = c.ptr);
            g && typeof g === "object" && (g = g.ptr);
            typeof d == "object" && (d = T(d));
            return vb(q, a, b, c, g, d);
          };
          k.prototype.AddInt16Attribute = k.prototype.AddInt16Attribute = function(a, b, c, g, d) {
            var q = this.ptr;
            t.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            c && typeof c === "object" && (c = c.ptr);
            g && typeof g === "object" && (g = g.ptr);
            typeof d == "object" && (d = S(d));
            return wb(q, a, b, c, g, d);
          };
          k.prototype.AddUInt16Attribute = k.prototype.AddUInt16Attribute = function(a, b, c, g, d) {
            var q = this.ptr;
            t.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            c && typeof c === "object" && (c = c.ptr);
            g && typeof g === "object" && (g = g.ptr);
            typeof d == "object" && (d = S(d));
            return xb(q, a, b, c, g, d);
          };
          k.prototype.AddInt32Attribute = k.prototype.AddInt32Attribute = function(a, b, c, g, d) {
            var q = this.ptr;
            t.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            c && typeof c === "object" && (c = c.ptr);
            g && typeof g === "object" && (g = g.ptr);
            typeof d == "object" && (d = I(d));
            return yb(q, a, b, c, g, d);
          };
          k.prototype.AddUInt32Attribute = k.prototype.AddUInt32Attribute = function(a, b, c, g, d) {
            var q = this.ptr;
            t.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            c && typeof c === "object" && (c = c.ptr);
            g && typeof g === "object" && (g = g.ptr);
            typeof d == "object" && (d = I(d));
            return zb(q, a, b, c, g, d);
          };
          k.prototype.AddMetadata = k.prototype.AddMetadata = function(a, b) {
            var c = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            return !!Ab(c, a, b);
          };
          k.prototype.SetMetadataForAttribute = k.prototype.SetMetadataForAttribute = function(a, b, c) {
            var g = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            c && typeof c === "object" && (c = c.ptr);
            return !!Bb(
              g,
              a,
              b,
              c
            );
          };
          k.prototype.SetNormalizedFlagForAttribute = k.prototype.SetNormalizedFlagForAttribute = function(a, b, c) {
            var g = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            c && typeof c === "object" && (c = c.ptr);
            return !!Cb(g, a, b, c);
          };
          k.prototype.__destroy__ = k.prototype.__destroy__ = function() {
            Db(this.ptr);
          };
          u.prototype = Object.create(B.prototype);
          u.prototype.constructor = u;
          u.prototype.__class__ = u;
          u.__cache__ = {};
          f.Encoder = u;
          u.prototype.SetEncodingMethod = u.prototype.SetEncodingMethod = function(a) {
            var b = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            Eb(b, a);
          };
          u.prototype.SetAttributeQuantization = u.prototype.SetAttributeQuantization = function(a, b) {
            var c = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            Fb(c, a, b);
          };
          u.prototype.SetAttributeExplicitQuantization = u.prototype.SetAttributeExplicitQuantization = function(a, b, c, g, d) {
            var q = this.ptr;
            t.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            c && typeof c === "object" && (c = c.ptr);
            typeof g == "object" && (g = N(g));
            d && typeof d === "object" && (d = d.ptr);
            Gb(q, a, b, c, g, d);
          };
          u.prototype.SetSpeedOptions = u.prototype.SetSpeedOptions = function(a, b) {
            var c = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            Hb(c, a, b);
          };
          u.prototype.SetTrackEncodedProperties = u.prototype.SetTrackEncodedProperties = function(a) {
            var b = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            Ib(b, a);
          };
          u.prototype.EncodeMeshToDracoBuffer = u.prototype.EncodeMeshToDracoBuffer = function(a, b) {
            var c = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            return Jb(c, a, b);
          };
          u.prototype.EncodePointCloudToDracoBuffer = u.prototype.EncodePointCloudToDracoBuffer = function(a, b, c) {
            var g = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            c && typeof c === "object" && (c = c.ptr);
            return Kb(g, a, b, c);
          };
          u.prototype.GetNumberOfEncodedPoints = u.prototype.GetNumberOfEncodedPoints = function() {
            return Lb(this.ptr);
          };
          u.prototype.GetNumberOfEncodedFaces = u.prototype.GetNumberOfEncodedFaces = function() {
            return Mb(this.ptr);
          };
          u.prototype.__destroy__ = u.prototype.__destroy__ = function() {
            Nb(this.ptr);
          };
          m.prototype = Object.create(B.prototype);
          m.prototype.constructor = m;
          m.prototype.__class__ = m;
          m.__cache__ = {};
          f.ExpertEncoder = m;
          m.prototype.SetEncodingMethod = m.prototype.SetEncodingMethod = function(a) {
            var b = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            Ob(b, a);
          };
          m.prototype.SetAttributeQuantization = m.prototype.SetAttributeQuantization = function(a, b) {
            var c = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            Pb(c, a, b);
          };
          m.prototype.SetAttributeExplicitQuantization = m.prototype.SetAttributeExplicitQuantization = function(a, b, c, g, d) {
            var q = this.ptr;
            t.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            c && typeof c === "object" && (c = c.ptr);
            typeof g == "object" && (g = N(g));
            d && typeof d === "object" && (d = d.ptr);
            Qb(q, a, b, c, g, d);
          };
          m.prototype.SetSpeedOptions = m.prototype.SetSpeedOptions = function(a, b) {
            var c = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            Rb(c, a, b);
          };
          m.prototype.SetTrackEncodedProperties = m.prototype.SetTrackEncodedProperties = function(a) {
            var b = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            Sb(b, a);
          };
          m.prototype.EncodeToDracoBuffer = m.prototype.EncodeToDracoBuffer = function(a, b) {
            var c = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            return Tb(c, a, b);
          };
          m.prototype.GetNumberOfEncodedPoints = m.prototype.GetNumberOfEncodedPoints = function() {
            return Ub(this.ptr);
          };
          m.prototype.GetNumberOfEncodedFaces = m.prototype.GetNumberOfEncodedFaces = function() {
            return Vb(this.ptr);
          };
          m.prototype.__destroy__ = m.prototype.__destroy__ = function() {
            Wb(this.ptr);
          };
          (function() {
            function a() {
              f.INVALID = Xb();
              f.POSITION = Yb();
              f.NORMAL = Zb();
              f.COLOR = $b();
              f.TEX_COORD = ac();
              f.GENERIC = bc();
              f.INVALID_GEOMETRY_TYPE = cc();
              f.POINT_CLOUD = dc();
              f.TRIANGULAR_MESH = ec();
              f.MESH_SEQUENTIAL_ENCODING = fc();
              f.MESH_EDGEBREAKER_ENCODING = hc();
            }
            ia ? a() : zc(a);
          })();
          if (typeof f.onModuleParsed === "function") f.onModuleParsed();
          return l.return(f);
        });
      };
    })();
    typeof exports2 === "object" && typeof module2 === "object" ? (module2.exports = DracoEncoderModule, module2.exports.default = DracoEncoderModule) : typeof define === "function" && define.amd && define([], function() {
      return DracoEncoderModule;
    });
  }
});

// node_modules/draco3dgltf/draco_decoder_gltf_nodejs.js
var require_draco_decoder_gltf_nodejs = __commonJS({
  "node_modules/draco3dgltf/draco_decoder_gltf_nodejs.js"(exports2, module2) {
    var $jscomp = $jscomp || {};
    $jscomp.scope = {};
    $jscomp.ASSUME_ES2020 = false;
    $jscomp.ASSUME_ES6 = $jscomp.ASSUME_ES2020;
    $jscomp.ASSUME_ES5 = $jscomp.ASSUME_ES6;
    $jscomp.ASSUME_NO_NATIVE_MAP = false;
    $jscomp.ASSUME_NO_NATIVE_SET = false;
    $jscomp.ISOLATE_POLYFILLS = false;
    $jscomp.FORCE_POLYFILL_PROMISE = false;
    $jscomp.FORCE_POLYFILL_PROMISE_WHEN_NO_UNHANDLED_REJECTION = false;
    $jscomp.INSTRUMENT_ASYNC_CONTEXT = true;
    $jscomp.objectCreate = $jscomp.ASSUME_ES5 || typeof Object.create == "function" ? Object.create : function(f) {
      var h = function() {
      };
      h.prototype = f;
      return new h();
    };
    $jscomp.defineProperty = $jscomp.ASSUME_ES5 || typeof Object.defineProperties == "function" ? Object.defineProperty : function(f, h, m) {
      if (f == Array.prototype || f == Object.prototype) return f;
      f[h] = m.value;
      return f;
    };
    $jscomp.getGlobal = function(f) {
      f = ["object" == typeof globalThis && globalThis, f, "object" == typeof window && window, "object" == typeof self && self, "object" == typeof global && global];
      for (var h = 0; h < f.length; ++h) {
        var m = f[h];
        if (m && m.Math == Math) return m;
      }
      throw Error("Cannot find global object");
    };
    $jscomp.global = $jscomp.ASSUME_ES2020 ? globalThis : $jscomp.getGlobal(exports2);
    $jscomp.IS_SYMBOL_NATIVE = typeof Symbol === "function" && typeof /* @__PURE__ */ Symbol("x") === "symbol";
    $jscomp.TRUST_ES6_POLYFILLS = !$jscomp.ISOLATE_POLYFILLS || $jscomp.IS_SYMBOL_NATIVE;
    $jscomp.polyfills = {};
    $jscomp.propertyToPolyfillSymbol = {};
    $jscomp.POLYFILL_PREFIX = "$jscp$";
    $jscomp.TYPED_ARRAY_CLASSES = (function() {
      var f = "Int8 Uint8 Uint8Clamped Int16 Uint16 Int32 Uint32 Float32 Float64".split(" ");
      $jscomp.global.BigInt64Array && (f.push("BigInt64"), f.push("BigUint64"));
      return f;
    })();
    $jscomp.polyfillTypedArrayMethod = function(f, h, m, q) {
      if (h) for (var g = 0; g < $jscomp.TYPED_ARRAY_CLASSES.length; g++) {
        var r = $jscomp.TYPED_ARRAY_CLASSES[g] + "Array.prototype." + f;
        $jscomp.ISOLATE_POLYFILLS ? $jscomp.polyfillIsolated(r, h, m, q) : $jscomp.polyfillUnisolated(r, h, m, q);
      }
    };
    $jscomp.polyfill = function(f, h, m, q) {
      h && ($jscomp.ISOLATE_POLYFILLS ? $jscomp.polyfillIsolated(f, h, m, q) : $jscomp.polyfillUnisolated(f, h, m, q));
    };
    $jscomp.polyfillUnisolated = function(f, h, m, q) {
      m = $jscomp.global;
      f = f.split(".");
      for (q = 0; q < f.length - 1; q++) {
        var g = f[q];
        if (!(g in m)) return;
        m = m[g];
      }
      f = f[f.length - 1];
      q = m[f];
      h = h(q);
      h != q && h != null && $jscomp.defineProperty(m, f, { configurable: true, writable: true, value: h });
    };
    $jscomp.polyfillIsolated = function(f, h, m, q) {
      var g = f.split(".");
      f = g.length === 1;
      q = g[0];
      q = !f && q in $jscomp.polyfills ? $jscomp.polyfills : $jscomp.global;
      for (var r = 0; r < g.length - 1; r++) {
        var k = g[r];
        if (!(k in q)) return;
        q = q[k];
      }
      g = g[g.length - 1];
      m = $jscomp.IS_SYMBOL_NATIVE && m === "es6" ? q[g] : null;
      h = h(m);
      h != null && (f ? $jscomp.defineProperty($jscomp.polyfills, g, { configurable: true, writable: true, value: h }) : h !== m && ($jscomp.propertyToPolyfillSymbol[g] === void 0 && (m = Math.random() * 1e9 >>> 0, $jscomp.propertyToPolyfillSymbol[g] = $jscomp.IS_SYMBOL_NATIVE ? $jscomp.global.Symbol(g) : $jscomp.POLYFILL_PREFIX + m + "$" + g), $jscomp.defineProperty(q, $jscomp.propertyToPolyfillSymbol[g], { configurable: true, writable: true, value: h })));
    };
    $jscomp.getConstructImplementation = function() {
      function f() {
        function m() {
        }
        new m();
        Reflect.construct(m, [], function() {
        });
        return new m() instanceof m;
      }
      if ($jscomp.TRUST_ES6_POLYFILLS && typeof Reflect != "undefined" && Reflect.construct) {
        if (f()) return Reflect.construct;
        var h = Reflect.construct;
        return function(m, q, g) {
          m = h(m, q);
          g && Reflect.setPrototypeOf(m, g.prototype);
          return m;
        };
      }
      return function(m, q, g) {
        g === void 0 && (g = m);
        g = $jscomp.objectCreate(g.prototype || Object.prototype);
        return Function.prototype.apply.call(m, g, q) || g;
      };
    };
    $jscomp.construct = { valueOf: $jscomp.getConstructImplementation }.valueOf();
    $jscomp.underscoreProtoCanBeSet = function() {
      var f = { a: true }, h = {};
      try {
        return h.__proto__ = f, h.a;
      } catch (m) {
      }
      return false;
    };
    $jscomp.setPrototypeOf = $jscomp.ASSUME_ES6 || $jscomp.TRUST_ES6_POLYFILLS && typeof Object.setPrototypeOf == "function" ? Object.setPrototypeOf : $jscomp.underscoreProtoCanBeSet() ? function(f, h) {
      f.__proto__ = h;
      if (f.__proto__ !== h) throw new TypeError(f + " is not extensible");
      return f;
    } : null;
    $jscomp.inherits = function(f, h) {
      f.prototype = $jscomp.objectCreate(h.prototype);
      f.prototype.constructor = f;
      if ($jscomp.ASSUME_ES6 || $jscomp.setPrototypeOf) {
        var m = $jscomp.setPrototypeOf;
        m(f, h);
      } else for (m in h) if (m != "prototype") if (Object.defineProperties) {
        var q = Object.getOwnPropertyDescriptor(h, m);
        q && Object.defineProperty(f, m, q);
      } else f[m] = h[m];
      f.superClass_ = h.prototype;
    };
    $jscomp.arrayIteratorImpl = function(f) {
      var h = 0;
      return function() {
        return h < f.length ? { done: false, value: f[h++] } : { done: true };
      };
    };
    $jscomp.arrayIterator = function(f) {
      return { next: $jscomp.arrayIteratorImpl(f) };
    };
    $jscomp.makeIterator = function(f) {
      var h = typeof Symbol != "undefined" && Symbol.iterator && f[Symbol.iterator];
      if (h) return h.call(f);
      if (typeof f.length == "number") return $jscomp.arrayIterator(f);
      throw Error(String(f) + " is not an iterable or ArrayLike");
    };
    $jscomp.arrayFromIterator = function(f) {
      for (var h, m = []; !(h = f.next()).done; ) m.push(h.value);
      return m;
    };
    $jscomp.arrayFromIterable = function(f) {
      return f instanceof Array ? f : $jscomp.arrayFromIterator($jscomp.makeIterator(f));
    };
    $jscomp.createTemplateTagFirstArg = function(f) {
      return $jscomp.createTemplateTagFirstArgWithRaw(f, f);
    };
    $jscomp.createTemplateTagFirstArgWithRaw = function(f, h) {
      f.raw = h;
      Object.freeze && (Object.freeze(f), Object.freeze(h));
      return f;
    };
    $jscomp.generator = {};
    $jscomp.generator.ensureIteratorResultIsObject_ = function(f) {
      if (!(f instanceof Object)) throw new TypeError("Iterator result " + f + " is not an object");
    };
    $jscomp.generator.Context = function() {
      this.isRunning_ = false;
      this.yieldAllIterator_ = null;
      this.yieldResult = void 0;
      this.nextAddress = 1;
      this.finallyAddress_ = this.catchAddress_ = 0;
      this.finallyContexts_ = this.abruptCompletion_ = null;
    };
    $jscomp.generator.Context.prototype.start_ = function() {
      if (this.isRunning_) throw new TypeError("Generator is already running");
      this.isRunning_ = true;
    };
    $jscomp.generator.Context.prototype.stop_ = function() {
      this.isRunning_ = false;
    };
    $jscomp.generator.Context.prototype.jumpToErrorHandler_ = function() {
      this.nextAddress = this.catchAddress_ || this.finallyAddress_;
    };
    $jscomp.generator.Context.prototype.next_ = function(f) {
      this.yieldResult = f;
    };
    $jscomp.generator.Context.prototype.throw_ = function(f) {
      this.abruptCompletion_ = { exception: f, isException: true };
      this.jumpToErrorHandler_();
    };
    $jscomp.generator.Context.prototype.getNextAddressJsc = function() {
      return this.nextAddress;
    };
    $jscomp.generator.Context.prototype.getNextAddressJsc = function() {
      return this.nextAddress;
    };
    $jscomp.generator.Context.prototype.getYieldResultJsc = function() {
      return this.yieldResult;
    };
    $jscomp.generator.Context.prototype.getYieldResultJsc = function() {
      return this.yieldResult;
    };
    $jscomp.generator.Context.prototype.return = function(f) {
      this.abruptCompletion_ = { return: f };
      this.nextAddress = this.finallyAddress_;
    };
    $jscomp.generator.Context.prototype["return"] = $jscomp.generator.Context.prototype.return;
    $jscomp.generator.Context.prototype.jumpThroughFinallyBlocks = function(f) {
      this.abruptCompletion_ = { jumpTo: f };
      this.nextAddress = this.finallyAddress_;
    };
    $jscomp.generator.Context.prototype.jumpThroughFinallyBlocks = $jscomp.generator.Context.prototype.jumpThroughFinallyBlocks;
    $jscomp.generator.Context.prototype.yield = function(f, h) {
      this.nextAddress = h;
      return { value: f };
    };
    $jscomp.generator.Context.prototype.yield = $jscomp.generator.Context.prototype.yield;
    $jscomp.generator.Context.prototype.yieldAll = function(f, h) {
      f = $jscomp.makeIterator(f);
      var m = f.next();
      $jscomp.generator.ensureIteratorResultIsObject_(m);
      if (m.done) this.yieldResult = m.value, this.nextAddress = h;
      else return this.yieldAllIterator_ = f, this.yield(m.value, h);
    };
    $jscomp.generator.Context.prototype.yieldAll = $jscomp.generator.Context.prototype.yieldAll;
    $jscomp.generator.Context.prototype.jumpTo = function(f) {
      this.nextAddress = f;
    };
    $jscomp.generator.Context.prototype.jumpTo = $jscomp.generator.Context.prototype.jumpTo;
    $jscomp.generator.Context.prototype.jumpToEnd = function() {
      this.nextAddress = 0;
    };
    $jscomp.generator.Context.prototype.jumpToEnd = $jscomp.generator.Context.prototype.jumpToEnd;
    $jscomp.generator.Context.prototype.setCatchFinallyBlocks = function(f, h) {
      this.catchAddress_ = f;
      h != void 0 && (this.finallyAddress_ = h);
    };
    $jscomp.generator.Context.prototype.setCatchFinallyBlocks = $jscomp.generator.Context.prototype.setCatchFinallyBlocks;
    $jscomp.generator.Context.prototype.setFinallyBlock = function(f) {
      this.catchAddress_ = 0;
      this.finallyAddress_ = f || 0;
    };
    $jscomp.generator.Context.prototype.setFinallyBlock = $jscomp.generator.Context.prototype.setFinallyBlock;
    $jscomp.generator.Context.prototype.leaveTryBlock = function(f, h) {
      this.nextAddress = f;
      this.catchAddress_ = h || 0;
    };
    $jscomp.generator.Context.prototype.leaveTryBlock = $jscomp.generator.Context.prototype.leaveTryBlock;
    $jscomp.generator.Context.prototype.enterCatchBlock = function(f) {
      this.catchAddress_ = f || 0;
      f = this.abruptCompletion_.exception;
      this.abruptCompletion_ = null;
      return f;
    };
    $jscomp.generator.Context.prototype.enterCatchBlock = $jscomp.generator.Context.prototype.enterCatchBlock;
    $jscomp.generator.Context.prototype.enterFinallyBlock = function(f, h, m) {
      m ? this.finallyContexts_[m] = this.abruptCompletion_ : this.finallyContexts_ = [this.abruptCompletion_];
      this.catchAddress_ = f || 0;
      this.finallyAddress_ = h || 0;
    };
    $jscomp.generator.Context.prototype.enterFinallyBlock = $jscomp.generator.Context.prototype.enterFinallyBlock;
    $jscomp.generator.Context.prototype.leaveFinallyBlock = function(f, h) {
      h = this.finallyContexts_.splice(h || 0)[0];
      if (h = this.abruptCompletion_ = this.abruptCompletion_ || h) {
        if (h.isException) return this.jumpToErrorHandler_();
        h.jumpTo != void 0 && this.finallyAddress_ < h.jumpTo ? (this.nextAddress = h.jumpTo, this.abruptCompletion_ = null) : this.nextAddress = this.finallyAddress_;
      } else this.nextAddress = f;
    };
    $jscomp.generator.Context.prototype.leaveFinallyBlock = $jscomp.generator.Context.prototype.leaveFinallyBlock;
    $jscomp.generator.Context.prototype.forIn = function(f) {
      return new $jscomp.generator.Context.PropertyIterator(f);
    };
    $jscomp.generator.Context.prototype.forIn = $jscomp.generator.Context.prototype.forIn;
    $jscomp.generator.Context.PropertyIterator = function(f) {
      this.object_ = f;
      this.properties_ = [];
      for (var h in f) this.properties_.push(h);
      this.properties_.reverse();
    };
    $jscomp.generator.Context.PropertyIterator.prototype.getNext = function() {
      for (; this.properties_.length > 0; ) {
        var f = this.properties_.pop();
        if (f in this.object_) return f;
      }
      return null;
    };
    $jscomp.generator.Context.PropertyIterator.prototype.getNext = $jscomp.generator.Context.PropertyIterator.prototype.getNext;
    $jscomp.generator.Engine_ = function(f) {
      this.context_ = new $jscomp.generator.Context();
      this.program_ = f;
    };
    $jscomp.generator.Engine_.prototype.next_ = function(f) {
      this.context_.start_();
      if (this.context_.yieldAllIterator_) return this.yieldAllStep_(this.context_.yieldAllIterator_.next, f, this.context_.next_);
      this.context_.next_(f);
      return this.nextStep_();
    };
    $jscomp.generator.Engine_.prototype.return_ = function(f) {
      this.context_.start_();
      var h = this.context_.yieldAllIterator_;
      if (h) return this.yieldAllStep_("return" in h ? h["return"] : function(m) {
        return { value: m, done: true };
      }, f, this.context_.return);
      this.context_.return(f);
      return this.nextStep_();
    };
    $jscomp.generator.Engine_.prototype.throw_ = function(f) {
      this.context_.start_();
      if (this.context_.yieldAllIterator_) return this.yieldAllStep_(this.context_.yieldAllIterator_["throw"], f, this.context_.next_);
      this.context_.throw_(f);
      return this.nextStep_();
    };
    $jscomp.generator.Engine_.prototype.yieldAllStep_ = function(f, h, m) {
      try {
        var q = f.call(this.context_.yieldAllIterator_, h);
        $jscomp.generator.ensureIteratorResultIsObject_(q);
        if (!q.done) return this.context_.stop_(), q;
        var g = q.value;
      } catch (r) {
        return this.context_.yieldAllIterator_ = null, this.context_.throw_(r), this.nextStep_();
      }
      this.context_.yieldAllIterator_ = null;
      m.call(this.context_, g);
      return this.nextStep_();
    };
    $jscomp.generator.Engine_.prototype.nextStep_ = function() {
      for (; this.context_.nextAddress; ) try {
        var f = this.program_(this.context_);
        if (f) return this.context_.stop_(), { value: f.value, done: false };
      } catch (h) {
        this.context_.yieldResult = void 0, this.context_.throw_(h);
      }
      this.context_.stop_();
      if (this.context_.abruptCompletion_) {
        f = this.context_.abruptCompletion_;
        this.context_.abruptCompletion_ = null;
        if (f.isException) throw f.exception;
        return { value: f.return, done: true };
      }
      return { value: void 0, done: true };
    };
    $jscomp.generator.Generator_ = function(f) {
      this.next = function(h) {
        return f.next_(h);
      };
      this.throw = function(h) {
        return f.throw_(h);
      };
      this.return = function(h) {
        return f.return_(h);
      };
      this[Symbol.iterator] = function() {
        return this;
      };
    };
    $jscomp.generator.createGenerator = function(f, h) {
      h = new $jscomp.generator.Generator_(new $jscomp.generator.Engine_(h));
      $jscomp.setPrototypeOf && f.prototype && $jscomp.setPrototypeOf(h, f.prototype);
      return h;
    };
    $jscomp.asyncExecutePromiseGenerator = function(f) {
      function h(q) {
        return f.next(q);
      }
      function m(q) {
        return f.throw(q);
      }
      return new Promise(function(q, g) {
        function r(k) {
          k.done ? q(k.value) : Promise.resolve(k.value).then(h, m).then(r, g);
        }
        r(f.next());
      });
    };
    $jscomp.asyncExecutePromiseGeneratorFunction = function(f) {
      return $jscomp.asyncExecutePromiseGenerator(f());
    };
    $jscomp.asyncExecutePromiseGeneratorProgram = function(f) {
      return $jscomp.asyncExecutePromiseGenerator(new $jscomp.generator.Generator_(new $jscomp.generator.Engine_(f)));
    };
    $jscomp.polyfill("globalThis", function(f) {
      return f || $jscomp.global;
    }, "es_2020", "es3");
    $jscomp.polyfill("Reflect", function(f) {
      return f ? f : {};
    }, "es6", "es3");
    $jscomp.polyfill("Reflect.construct", function(f) {
      return $jscomp.construct;
    }, "es6", "es3");
    $jscomp.polyfill("Reflect.setPrototypeOf", function(f) {
      if (f) return f;
      if ($jscomp.setPrototypeOf) {
        var h = $jscomp.setPrototypeOf;
        return function(m, q) {
          try {
            return h(m, q), true;
          } catch (g) {
            return false;
          }
        };
      }
      return null;
    }, "es6", "es5");
    $jscomp.initSymbol = function() {
    };
    $jscomp.polyfill("Symbol", function(f) {
      if (f) return f;
      var h = function(r, k) {
        this.$jscomp$symbol$id_ = r;
        $jscomp.defineProperty(this, "description", { configurable: true, writable: true, value: k });
      };
      h.prototype.toString = function() {
        return this.$jscomp$symbol$id_;
      };
      var m = "jscomp_symbol_" + (Math.random() * 1e9 >>> 0) + "_", q = 0, g = function(r) {
        if (this instanceof g) throw new TypeError("Symbol is not a constructor");
        return new h(m + (r || "") + "_" + q++, r);
      };
      return g;
    }, "es6", "es3");
    $jscomp.polyfill("Symbol.iterator", function(f) {
      if (f) return f;
      f = /* @__PURE__ */ Symbol("Symbol.iterator");
      $jscomp.defineProperty(Array.prototype, f, { configurable: true, writable: true, value: function() {
        return $jscomp.iteratorPrototype($jscomp.arrayIteratorImpl(this));
      } });
      return f;
    }, "es6", "es3");
    $jscomp.iteratorPrototype = function(f) {
      f = { next: f };
      f[Symbol.iterator] = function() {
        return this;
      };
      return f;
    };
    $jscomp.polyfill("Promise", function(f) {
      function h() {
        this.batch_ = null;
      }
      function m(k) {
        return k instanceof g ? k : new g(function(p, t) {
          p(k);
        });
      }
      if (f && (!($jscomp.FORCE_POLYFILL_PROMISE || $jscomp.FORCE_POLYFILL_PROMISE_WHEN_NO_UNHANDLED_REJECTION && typeof $jscomp.global.PromiseRejectionEvent === "undefined") || !$jscomp.global.Promise || $jscomp.global.Promise.toString().indexOf("[native code]") === -1)) return f;
      h.prototype.asyncExecute = function(k) {
        if (this.batch_ == null) {
          this.batch_ = [];
          var p = this;
          this.asyncExecuteFunction(function() {
            p.executeBatch_();
          });
        }
        this.batch_.push(k);
      };
      var q = $jscomp.global.setTimeout;
      h.prototype.asyncExecuteFunction = function(k) {
        q(k, 0);
      };
      h.prototype.executeBatch_ = function() {
        for (; this.batch_ && this.batch_.length; ) {
          var k = this.batch_;
          this.batch_ = [];
          for (var p = 0; p < k.length; ++p) {
            var t = k[p];
            k[p] = null;
            try {
              t();
            } catch (v) {
              this.asyncThrow_(v);
            }
          }
        }
        this.batch_ = null;
      };
      h.prototype.asyncThrow_ = function(k) {
        this.asyncExecuteFunction(function() {
          throw k;
        });
      };
      var g = function(k) {
        this.state_ = 0;
        this.result_ = void 0;
        this.onSettledCallbacks_ = [];
        this.isRejectionHandled_ = false;
        var p = this.createResolveAndReject_();
        try {
          k(p.resolve, p.reject);
        } catch (t) {
          p.reject(t);
        }
      };
      g.prototype.createResolveAndReject_ = function() {
        function k(v) {
          return function(A) {
            t || (t = true, v.call(p, A));
          };
        }
        var p = this, t = false;
        return { resolve: k(this.resolveTo_), reject: k(this.reject_) };
      };
      g.prototype.resolveTo_ = function(k) {
        if (k === this) this.reject_(new TypeError("A Promise cannot resolve to itself"));
        else if (k instanceof g) this.settleSameAsPromise_(k);
        else {
          a: switch (typeof k) {
            case "object":
              var p = k != null;
              break a;
            case "function":
              p = true;
              break a;
            default:
              p = false;
          }
          p ? this.resolveToNonPromiseObj_(k) : this.fulfill_(k);
        }
      };
      g.prototype.resolveToNonPromiseObj_ = function(k) {
        var p = void 0;
        try {
          p = k.then;
        } catch (t) {
          this.reject_(t);
          return;
        }
        typeof p == "function" ? this.settleSameAsThenable_(p, k) : this.fulfill_(k);
      };
      g.prototype.reject_ = function(k) {
        this.settle_(2, k);
      };
      g.prototype.fulfill_ = function(k) {
        this.settle_(1, k);
      };
      g.prototype.settle_ = function(k, p) {
        if (this.state_ != 0) throw Error("Cannot settle(" + k + ", " + p + "): Promise already settled in state" + this.state_);
        this.state_ = k;
        this.result_ = p;
        this.state_ === 2 && this.scheduleUnhandledRejectionCheck_();
        this.executeOnSettledCallbacks_();
      };
      g.prototype.scheduleUnhandledRejectionCheck_ = function() {
        var k = this;
        q(function() {
          if (k.notifyUnhandledRejection_()) {
            var p = $jscomp.global.console;
            typeof p !== "undefined" && p.error(k.result_);
          }
        }, 1);
      };
      g.prototype.notifyUnhandledRejection_ = function() {
        if (this.isRejectionHandled_) return false;
        var k = $jscomp.global.CustomEvent, p = $jscomp.global.Event, t = $jscomp.global.dispatchEvent;
        if (typeof t === "undefined") return true;
        typeof k === "function" ? k = new k("unhandledrejection", { cancelable: true }) : typeof p === "function" ? k = new p("unhandledrejection", { cancelable: true }) : (k = $jscomp.global.document.createEvent("CustomEvent"), k.initCustomEvent("unhandledrejection", false, true, k));
        k.promise = this;
        k.reason = this.result_;
        return t(k);
      };
      g.prototype.executeOnSettledCallbacks_ = function() {
        if (this.onSettledCallbacks_ != null) {
          for (var k = 0; k < this.onSettledCallbacks_.length; ++k) r.asyncExecute(this.onSettledCallbacks_[k]);
          this.onSettledCallbacks_ = null;
        }
      };
      var r = new h();
      g.prototype.settleSameAsPromise_ = function(k) {
        var p = this.createResolveAndReject_();
        k.callWhenSettled_(p.resolve, p.reject);
      };
      g.prototype.settleSameAsThenable_ = function(k, p) {
        var t = this.createResolveAndReject_();
        try {
          k.call(p, t.resolve, t.reject);
        } catch (v) {
          t.reject(v);
        }
      };
      g.prototype.then = function(k, p) {
        function t(B, z) {
          return typeof B == "function" ? function(H) {
            try {
              v(B(H));
            } catch (D) {
              A(D);
            }
          } : z;
        }
        var v, A, E = new g(function(B, z) {
          v = B;
          A = z;
        });
        this.callWhenSettled_(t(k, v), t(p, A));
        return E;
      };
      g.prototype.catch = function(k) {
        return this.then(void 0, k);
      };
      g.prototype.callWhenSettled_ = function(k, p) {
        function t() {
          switch (v.state_) {
            case 1:
              k(v.result_);
              break;
            case 2:
              p(v.result_);
              break;
            default:
              throw Error("Unexpected state: " + v.state_);
          }
        }
        var v = this;
        this.onSettledCallbacks_ == null ? r.asyncExecute(t) : this.onSettledCallbacks_.push(t);
        this.isRejectionHandled_ = true;
      };
      g.resolve = m;
      g.reject = function(k) {
        return new g(function(p, t) {
          t(k);
        });
      };
      g.race = function(k) {
        return new g(function(p, t) {
          for (var v = $jscomp.makeIterator(k), A = v.next(); !A.done; A = v.next()) m(A.value).callWhenSettled_(p, t);
        });
      };
      g.all = function(k) {
        var p = $jscomp.makeIterator(k), t = p.next();
        return t.done ? m([]) : new g(function(v, A) {
          function E(H) {
            return function(D) {
              B[H] = D;
              z--;
              z == 0 && v(B);
            };
          }
          var B = [], z = 0;
          do
            B.push(void 0), z++, m(t.value).callWhenSettled_(E(B.length - 1), A), t = p.next();
          while (!t.done);
        });
      };
      return g;
    }, "es6", "es3");
    $jscomp.checkStringArgs = function(f, h, m) {
      if (f == null) throw new TypeError("The 'this' value for String.prototype." + m + " must not be null or undefined");
      if (h instanceof RegExp) throw new TypeError("First argument to String.prototype." + m + " must not be a regular expression");
      return f + "";
    };
    $jscomp.polyfill("String.prototype.startsWith", function(f) {
      return f ? f : function(h, m) {
        var q = $jscomp.checkStringArgs(this, h, "startsWith");
        h += "";
        var g = q.length, r = h.length;
        m = Math.max(0, Math.min(m | 0, q.length));
        for (var k = 0; k < r && m < g; ) if (q[m++] != h[k++]) return false;
        return k >= r;
      };
    }, "es6", "es3");
    $jscomp.polyfill("String.prototype.codePointAt", function(f) {
      return f ? f : function(h) {
        var m = $jscomp.checkStringArgs(this, null, "codePointAt"), q = m.length;
        h = Number(h) || 0;
        if (h >= 0 && h < q) {
          h |= 0;
          var g = m.charCodeAt(h);
          if (g < 55296 || g > 56319 || h + 1 === q) return g;
          h = m.charCodeAt(h + 1);
          return h < 56320 || h > 57343 ? g : (g - 55296) * 1024 + h + 9216;
        }
      };
    }, "es6", "es3");
    var DracoDecoderModule = (function() {
      var f, h, m = (f = globalThis.document) == null ? void 0 : (h = f.currentScript) == null ? void 0 : h.src;
      return function(q) {
        function g() {
          this.ptr = wa();
          C(g)[this.ptr] = this;
        }
        function r() {
          this.ptr = xa();
          C(r)[this.ptr] = this;
        }
        function k() {
          this.ptr = ya();
          C(k)[this.ptr] = this;
        }
        function p() {
          this.ptr = za();
          C(p)[this.ptr] = this;
        }
        function t() {
          this.ptr = Aa();
          C(t)[this.ptr] = this;
        }
        function v() {
          this.ptr = Ba();
          C(v)[this.ptr] = this;
        }
        function A() {
          this.ptr = Ca();
          C(A)[this.ptr] = this;
        }
        function E() {
          this.ptr = Da();
          C(E)[this.ptr] = this;
        }
        function B() {
          this.ptr = Ea();
          C(B)[this.ptr] = this;
        }
        function z() {
          throw "cannot construct a Status, no constructor in IDL";
        }
        function H() {
          this.ptr = Fa();
          C(H)[this.ptr] = this;
        }
        function D() {
          this.ptr = Ga();
          C(D)[this.ptr] = this;
        }
        function I() {
          this.ptr = Ha();
          C(I)[this.ptr] = this;
        }
        function J() {
          this.ptr = Ia();
          C(J)[this.ptr] = this;
        }
        function F() {
          this.ptr = Ja();
          C(F)[this.ptr] = this;
        }
        function x() {
          this.ptr = Ka();
          C(x)[this.ptr] = this;
        }
        function O() {
          this.ptr = La();
          C(O)[this.ptr] = this;
        }
        function K() {
          this.ptr = Ma();
          C(K)[this.ptr] = this;
        }
        function M() {
          this.ptr = Na();
          C(M)[this.ptr] = this;
        }
        function Q() {
          throw "cannot construct a VoidPtr, no constructor in IDL";
        }
        function ja(l) {
          if (typeof l === "object") {
            for (var a = u.alloc(l, P), b = 0; b < l.length; b++) P[a + b] = l[b];
            return a;
          }
          return l;
        }
        function R(l) {
          if (typeof l === "string") {
            l = Oa(l);
            for (var a = u.alloc(l, P), b = 0; b < l.length; b++) P[a + b] = l[b];
            return a;
          }
          return l;
        }
        function Bd(l) {
          return l.__class__;
        }
        function Cd(l) {
          return l.ptr;
        }
        function Dd(l, a) {
          return l.ptr === a.ptr;
        }
        function Ed(l) {
          if (!l.__destroy__) throw "Error: Cannot destroy object. (Did you create it yourself?)";
          l.__destroy__();
          delete C(l.__class__)[l.ptr];
        }
        function Fd(l, a) {
          return N(l.ptr, a);
        }
        function N(l, a) {
          var b = C(a), d = b[l];
          if (d) return d;
          d = Object.create((a || y).prototype);
          d.ptr = l;
          return b[l] = d;
        }
        function C(l) {
          return (l || y).__cache__;
        }
        function y() {
        }
        function Gd() {
          var l, a, b;
          return (0, $jscomp.asyncExecutePromiseGeneratorProgram)(function(d) {
            if (d.getNextAddressJsc() == 1) {
              Hd();
              l = c.setStatus;
              if (!l) return d.jumpTo(2);
              l("Running...");
              return d.yield(new Promise(function(n) {
                return setTimeout(n, 1);
              }), 3);
            }
            d.getNextAddressJsc() != 2 && setTimeout(l, 1, "");
            if (ka) return d.return();
            la = true;
            Z(ma);
            aa.e();
            (b = (a = c).onRuntimeInitialized) == null || b.call(a);
            Id();
            d.jumpToEnd();
          });
        }
        function Jd() {
          function l(e) {
            e = aa = e.exports;
            c._webidl_free = e.f;
            c._free = e.g;
            c._webidl_malloc = e.h;
            c._malloc = e.i;
            Pa = c._emscripten_bind_VoidPtr___destroy___0 = e.j;
            Na = c._emscripten_bind_DecoderBuffer_DecoderBuffer_0 = e.k;
            Qa = c._emscripten_bind_DecoderBuffer_Init_2 = e.l;
            Ra = c._emscripten_bind_DecoderBuffer___destroy___0 = e.m;
            Ma = c._emscripten_bind_AttributeTransformData_AttributeTransformData_0 = e.n;
            Sa = c._emscripten_bind_AttributeTransformData_transform_type_0 = e.o;
            Ta = c._emscripten_bind_AttributeTransformData___destroy___0 = e.p;
            La = c._emscripten_bind_GeometryAttribute_GeometryAttribute_0 = e.q;
            Ua = c._emscripten_bind_GeometryAttribute___destroy___0 = e.r;
            Ka = c._emscripten_bind_PointAttribute_PointAttribute_0 = e.s;
            Va = c._emscripten_bind_PointAttribute_size_0 = e.t;
            Wa = c._emscripten_bind_PointAttribute_GetAttributeTransformData_0 = e.u;
            Xa = c._emscripten_bind_PointAttribute_attribute_type_0 = e.v;
            Ya = c._emscripten_bind_PointAttribute_data_type_0 = e.w;
            Za = c._emscripten_bind_PointAttribute_num_components_0 = e.x;
            $a = c._emscripten_bind_PointAttribute_normalized_0 = e.y;
            ab = c._emscripten_bind_PointAttribute_byte_stride_0 = e.z;
            bb = c._emscripten_bind_PointAttribute_byte_offset_0 = e.A;
            cb = c._emscripten_bind_PointAttribute_unique_id_0 = e.B;
            db = c._emscripten_bind_PointAttribute___destroy___0 = e.C;
            Ja = c._emscripten_bind_AttributeQuantizationTransform_AttributeQuantizationTransform_0 = e.D;
            eb = c._emscripten_bind_AttributeQuantizationTransform_InitFromAttribute_1 = e.E;
            fb = c._emscripten_bind_AttributeQuantizationTransform_quantization_bits_0 = e.F;
            gb = c._emscripten_bind_AttributeQuantizationTransform_min_value_1 = e.G;
            hb = c._emscripten_bind_AttributeQuantizationTransform_range_0 = e.H;
            ib = c._emscripten_bind_AttributeQuantizationTransform___destroy___0 = e.I;
            Ia = c._emscripten_bind_AttributeOctahedronTransform_AttributeOctahedronTransform_0 = e.J;
            jb = c._emscripten_bind_AttributeOctahedronTransform_InitFromAttribute_1 = e.K;
            kb = c._emscripten_bind_AttributeOctahedronTransform_quantization_bits_0 = e.L;
            lb = c._emscripten_bind_AttributeOctahedronTransform___destroy___0 = e.M;
            Ha = c._emscripten_bind_PointCloud_PointCloud_0 = e.N;
            mb = c._emscripten_bind_PointCloud_num_attributes_0 = e.O;
            nb = c._emscripten_bind_PointCloud_num_points_0 = e.P;
            ob = c._emscripten_bind_PointCloud___destroy___0 = e.Q;
            Ga = c._emscripten_bind_Mesh_Mesh_0 = e.R;
            pb = c._emscripten_bind_Mesh_num_faces_0 = e.S;
            qb = c._emscripten_bind_Mesh_num_attributes_0 = e.T;
            rb = c._emscripten_bind_Mesh_num_points_0 = e.U;
            sb = c._emscripten_bind_Mesh___destroy___0 = e.V;
            Fa = c._emscripten_bind_Metadata_Metadata_0 = e.W;
            tb = c._emscripten_bind_Metadata___destroy___0 = e.X;
            ub = c._emscripten_bind_Status_code_0 = e.Y;
            vb = c._emscripten_bind_Status_ok_0 = e.Z;
            wb = c._emscripten_bind_Status_error_msg_0 = e._;
            xb = c._emscripten_bind_Status___destroy___0 = e.$;
            Ea = c._emscripten_bind_DracoFloat32Array_DracoFloat32Array_0 = e.aa;
            yb = c._emscripten_bind_DracoFloat32Array_GetValue_1 = e.ba;
            zb = c._emscripten_bind_DracoFloat32Array_size_0 = e.ca;
            Ab = c._emscripten_bind_DracoFloat32Array___destroy___0 = e.da;
            Da = c._emscripten_bind_DracoInt8Array_DracoInt8Array_0 = e.ea;
            Bb = c._emscripten_bind_DracoInt8Array_GetValue_1 = e.fa;
            Cb = c._emscripten_bind_DracoInt8Array_size_0 = e.ga;
            Db = c._emscripten_bind_DracoInt8Array___destroy___0 = e.ha;
            Ca = c._emscripten_bind_DracoUInt8Array_DracoUInt8Array_0 = e.ia;
            Eb = c._emscripten_bind_DracoUInt8Array_GetValue_1 = e.ja;
            Fb = c._emscripten_bind_DracoUInt8Array_size_0 = e.ka;
            Gb = c._emscripten_bind_DracoUInt8Array___destroy___0 = e.la;
            Ba = c._emscripten_bind_DracoInt16Array_DracoInt16Array_0 = e.ma;
            Hb = c._emscripten_bind_DracoInt16Array_GetValue_1 = e.na;
            Ib = c._emscripten_bind_DracoInt16Array_size_0 = e.oa;
            Jb = c._emscripten_bind_DracoInt16Array___destroy___0 = e.pa;
            Aa = c._emscripten_bind_DracoUInt16Array_DracoUInt16Array_0 = e.qa;
            Kb = c._emscripten_bind_DracoUInt16Array_GetValue_1 = e.ra;
            Lb = c._emscripten_bind_DracoUInt16Array_size_0 = e.sa;
            Mb = c._emscripten_bind_DracoUInt16Array___destroy___0 = e.ta;
            za = c._emscripten_bind_DracoInt32Array_DracoInt32Array_0 = e.ua;
            Nb = c._emscripten_bind_DracoInt32Array_GetValue_1 = e.va;
            Ob = c._emscripten_bind_DracoInt32Array_size_0 = e.wa;
            Pb = c._emscripten_bind_DracoInt32Array___destroy___0 = e.xa;
            ya = c._emscripten_bind_DracoUInt32Array_DracoUInt32Array_0 = e.ya;
            Qb = c._emscripten_bind_DracoUInt32Array_GetValue_1 = e.za;
            Rb = c._emscripten_bind_DracoUInt32Array_size_0 = e.Aa;
            Sb = c._emscripten_bind_DracoUInt32Array___destroy___0 = e.Ba;
            xa = c._emscripten_bind_MetadataQuerier_MetadataQuerier_0 = e.Ca;
            Tb = c._emscripten_bind_MetadataQuerier_HasEntry_2 = e.Da;
            Ub = c._emscripten_bind_MetadataQuerier_GetIntEntry_2 = e.Ea;
            Vb = c._emscripten_bind_MetadataQuerier_GetIntEntryArray_3 = e.Fa;
            Wb = c._emscripten_bind_MetadataQuerier_GetDoubleEntry_2 = e.Ga;
            Xb = c._emscripten_bind_MetadataQuerier_GetStringEntry_2 = e.Ha;
            Yb = c._emscripten_bind_MetadataQuerier_NumEntries_1 = e.Ia;
            Zb = c._emscripten_bind_MetadataQuerier_GetEntryName_2 = e.Ja;
            $b = c._emscripten_bind_MetadataQuerier___destroy___0 = e.Ka;
            wa = c._emscripten_bind_Decoder_Decoder_0 = e.La;
            ac = c._emscripten_bind_Decoder_DecodeArrayToPointCloud_3 = e.Ma;
            bc = c._emscripten_bind_Decoder_DecodeArrayToMesh_3 = e.Na;
            cc = c._emscripten_bind_Decoder_GetAttributeId_2 = e.Oa;
            dc = c._emscripten_bind_Decoder_GetAttributeIdByName_2 = e.Pa;
            ec = c._emscripten_bind_Decoder_GetAttributeIdByMetadataEntry_3 = e.Qa;
            fc = c._emscripten_bind_Decoder_GetAttribute_2 = e.Ra;
            hc = c._emscripten_bind_Decoder_GetAttributeByUniqueId_2 = e.Sa;
            ic = c._emscripten_bind_Decoder_GetMetadata_1 = e.Ta;
            jc = c._emscripten_bind_Decoder_GetAttributeMetadata_2 = e.Ua;
            kc = c._emscripten_bind_Decoder_GetFaceFromMesh_3 = e.Va;
            lc = c._emscripten_bind_Decoder_GetTriangleStripsFromMesh_2 = e.Wa;
            mc = c._emscripten_bind_Decoder_GetTrianglesUInt16Array_3 = e.Xa;
            nc = c._emscripten_bind_Decoder_GetTrianglesUInt32Array_3 = e.Ya;
            oc = c._emscripten_bind_Decoder_GetAttributeFloat_3 = e.Za;
            pc = c._emscripten_bind_Decoder_GetAttributeFloatForAllPoints_3 = e._a;
            qc = c._emscripten_bind_Decoder_GetAttributeIntForAllPoints_3 = e.$a;
            rc = c._emscripten_bind_Decoder_GetAttributeInt8ForAllPoints_3 = e.ab;
            sc = c._emscripten_bind_Decoder_GetAttributeUInt8ForAllPoints_3 = e.bb;
            tc = c._emscripten_bind_Decoder_GetAttributeInt16ForAllPoints_3 = e.cb;
            uc = c._emscripten_bind_Decoder_GetAttributeUInt16ForAllPoints_3 = e.db;
            vc = c._emscripten_bind_Decoder_GetAttributeInt32ForAllPoints_3 = e.eb;
            wc = c._emscripten_bind_Decoder_GetAttributeUInt32ForAllPoints_3 = e.fb;
            xc = c._emscripten_bind_Decoder_GetAttributeDataArrayForAllPoints_5 = e.gb;
            yc = c._emscripten_bind_Decoder_SkipAttributeTransform_1 = e.hb;
            zc = c._emscripten_bind_Decoder_GetEncodedGeometryType_Deprecated_1 = e.ib;
            Ac = c._emscripten_bind_Decoder_DecodeBufferToPointCloud_2 = e.jb;
            Bc = c._emscripten_bind_Decoder_DecodeBufferToMesh_2 = e.kb;
            Cc = c._emscripten_bind_Decoder___destroy___0 = e.lb;
            Dc = c._emscripten_enum_draco_AttributeTransformType_ATTRIBUTE_INVALID_TRANSFORM = e.mb;
            Ec = c._emscripten_enum_draco_AttributeTransformType_ATTRIBUTE_NO_TRANSFORM = e.nb;
            Fc = c._emscripten_enum_draco_AttributeTransformType_ATTRIBUTE_QUANTIZATION_TRANSFORM = e.ob;
            Gc = c._emscripten_enum_draco_AttributeTransformType_ATTRIBUTE_OCTAHEDRON_TRANSFORM = e.pb;
            Hc = c._emscripten_enum_draco_GeometryAttribute_Type_INVALID = e.qb;
            Ic = c._emscripten_enum_draco_GeometryAttribute_Type_POSITION = e.rb;
            Jc = c._emscripten_enum_draco_GeometryAttribute_Type_NORMAL = e.sb;
            Kc = c._emscripten_enum_draco_GeometryAttribute_Type_COLOR = e.tb;
            Lc = c._emscripten_enum_draco_GeometryAttribute_Type_TEX_COORD = e.ub;
            Mc = c._emscripten_enum_draco_GeometryAttribute_Type_GENERIC = e.vb;
            Nc = c._emscripten_enum_draco_EncodedGeometryType_INVALID_GEOMETRY_TYPE = e.wb;
            Oc = c._emscripten_enum_draco_EncodedGeometryType_POINT_CLOUD = e.xb;
            Pc = c._emscripten_enum_draco_EncodedGeometryType_TRIANGULAR_MESH = e.yb;
            Qc = c._emscripten_enum_draco_DataType_DT_INVALID = e.zb;
            Rc = c._emscripten_enum_draco_DataType_DT_INT8 = e.Ab;
            Sc = c._emscripten_enum_draco_DataType_DT_UINT8 = e.Bb;
            Tc = c._emscripten_enum_draco_DataType_DT_INT16 = e.Cb;
            Uc = c._emscripten_enum_draco_DataType_DT_UINT16 = e.Db;
            Vc = c._emscripten_enum_draco_DataType_DT_INT32 = e.Eb;
            Wc = c._emscripten_enum_draco_DataType_DT_UINT32 = e.Fb;
            Xc = c._emscripten_enum_draco_DataType_DT_INT64 = e.Gb;
            Yc = c._emscripten_enum_draco_DataType_DT_UINT64 = e.Hb;
            Zc = c._emscripten_enum_draco_DataType_DT_FLOAT32 = e.Ib;
            $c = c._emscripten_enum_draco_DataType_DT_FLOAT64 = e.Jb;
            ad = c._emscripten_enum_draco_DataType_DT_BOOL = e.Kb;
            bd = c._emscripten_enum_draco_DataType_DT_TYPES_COUNT = e.Lb;
            cd = c._emscripten_enum_draco_StatusCode_OK = e.Mb;
            dd = c._emscripten_enum_draco_StatusCode_DRACO_ERROR = e.Nb;
            ed = c._emscripten_enum_draco_StatusCode_IO_ERROR = e.Ob;
            fd = c._emscripten_enum_draco_StatusCode_INVALID_PARAMETER = e.Pb;
            gd = c._emscripten_enum_draco_StatusCode_UNSUPPORTED_VERSION = e.Qb;
            hd = c._emscripten_enum_draco_StatusCode_UNKNOWN_VERSION = e.Rb;
            ba = e.d;
            id();
            return aa;
          }
          var a, b, d, n;
          return (0, $jscomp.asyncExecutePromiseGeneratorProgram)(function(e) {
            if (e.getNextAddressJsc() == 1) {
              a = { a: jd };
              if (b = c.instantiateWasm) return e.return(new Promise(function(w) {
                b(
                  a,
                  function(G) {
                    return w(l(G));
                  }
                );
              }));
              ca != null || (ca = Kd("draco_decoder_gltf.wasm"));
              return e.yield(Ld(W, ca, a), 2);
            }
            d = e.getYieldResultJsc();
            n = l(d.instance);
            return e.return(n);
          });
        }
        function Ld(l, a, b) {
          var d, n, e;
          return (0, $jscomp.asyncExecutePromiseGeneratorProgram)(function(w) {
            switch (w.getNextAddressJsc()) {
              case 1:
                if (l || X(a) || na) {
                  w.jumpTo(2);
                  break;
                }
                w.setCatchFinallyBlocks(3);
                d = fetch(a, { credentials: "same-origin" });
                return w.yield(WebAssembly.instantiateStreaming(d, b), 5);
              case 5:
                return n = w.getYieldResultJsc(), w.return(n);
              case 3:
                e = w.enterCatchBlock(), T("wasm streaming compile failed: " + e), T("falling back to ArrayBuffer instantiation");
              case 2:
                return w.return(Md(a, b));
            }
          });
        }
        function Md(l, a) {
          var b, d, n;
          return (0, $jscomp.asyncExecutePromiseGeneratorProgram)(function(e) {
            switch (e.getNextAddressJsc()) {
              case 1:
                return e.setCatchFinallyBlocks(2), e.yield(Nd(l), 4);
              case 4:
                return b = e.getYieldResultJsc(), e.yield(WebAssembly.instantiate(b, a), 5);
              case 5:
                return d = e.getYieldResultJsc(), e.return(d);
              case 2:
                n = e.enterCatchBlock(), T("failed to asynchronously prepare wasm: " + n), U(n), e.jumpToEnd();
            }
          });
        }
        function Nd(l) {
          var a;
          return (0, $jscomp.asyncExecutePromiseGeneratorProgram)(function(b) {
            switch (b.getNextAddressJsc()) {
              case 1:
                if (W) {
                  b.jumpTo(2);
                  break;
                }
                b.setCatchFinallyBlocks(3);
                return b.yield(oa(l), 5);
              case 5:
                return a = b.getYieldResultJsc(), b.return(new Uint8Array(a));
              case 3:
                b.enterCatchBlock();
              case 2:
                var d = b.return;
                if (l == ca && W) var n = new Uint8Array(W);
                else if (da) n = da(l);
                else throw "both async and sync fetching of the wasm failed";
                return d.call(b, n);
            }
          });
        }
        function U(l) {
          var a, b;
          (b = (a = c).onAbort) == null || b.call(a, l);
          l = "Aborted(" + l + ")";
          T(l);
          ka = true;
          throw new WebAssembly.RuntimeError(l + ". Build with -sASSERTIONS for more info.");
        }
        function Id() {
          var l = c.postRun;
          l && (typeof l == "function" && (l = [l]), ea.push.apply(ea, (0, $jscomp.arrayFromIterable)(l)));
          Z(ea);
        }
        function Hd() {
          var l = c.preRun;
          l && (typeof l == "function" && (l = [l]), fa.push.apply(fa, (0, $jscomp.arrayFromIterable)(l)));
          Z(fa);
        }
        function id() {
          var l, a;
          ((l = P) == null ? 0 : (a = l.buffer) == null ? 0 : a.resizable) || (l = ba.buffer, c.HEAP8 = P = new Int8Array(l), c.HEAP16 = new Int16Array(l), c.HEAPU8 = pa = new Uint8Array(l), c.HEAPU16 = new Uint16Array(l), c.HEAP32 = new Int32Array(l), c.HEAPU32 = S = new Uint32Array(l), c.HEAPF32 = new Float32Array(l), c.HEAPF64 = new Float64Array(l));
        }
        function Kd(l) {
          return c.locateFile ? c.locateFile(l, Y) : Y + l;
        }
        function Od(l) {
          if (typeof l !== "string") return false;
          l = l.split(".");
          return l.length < 2 || l.length > 3 ? false : l[0] == 1 && l[1] >= 0 && l[1] <= 5 ? true : l[0] != 0 || l[1] > 10 ? false : true;
        }
        q = q === void 0 ? {} : q;
        var c, kd, ha, ld, md, nd, na, qa, ra, Y, oa, da, sa, T, W, ka, X, ta, od, la, ca, P, Z, ea, fa, S, L, pd, qd, rd, sd, td, ua, ud, pa, vd, wd, xd, Oa, va, yd, zd, ia, ma, Ad, V, Pa, Na, Qa, Ra, Ma, Sa, Ta, La, Ua, Ka, Va, Wa, Xa, Ya, Za, $a, ab, bb, cb, db, Ja, eb, fb, gb, hb, ib, Ia, jb, kb, lb, Ha, mb, nb, ob, Ga, pb, qb, rb, sb, Fa, tb, ub, vb, wb, xb, Ea, yb, zb, Ab, Da, Bb, Cb, Db, Ca, Eb, Fb, Gb, Ba, Hb, Ib, Jb, Aa, Kb, Lb, Mb, za, Nb, Ob, Pb, ya, Qb, Rb, Sb, xa, Tb, Ub, Vb, Wb, Xb, Yb, Zb, $b, wa, ac, bc, cc, dc, ec, fc, hc, ic, jc, kc, lc, mc, nc, oc, pc, qc, rc, sc, tc, uc, vc, wc, xc, yc, zc, Ac, Bc, Cc, Dc, Ec, Fc, Gc, Hc, Ic, Jc, Kc, Lc, Mc, Nc, Oc, Pc, Qc, Rc, Sc, Tc, Uc, Vc, Wc, Xc, Yc, Zc, $c, ad, bd, cd, dd, ed, fd, gd, hd, ba, jd, aa, u;
        return (0, $jscomp.asyncExecutePromiseGeneratorProgram)(function(l) {
          if (l.getNextAddressJsc() == 1) {
            c = q;
            kd = !!globalThis.window;
            ha = !!globalThis.WorkerGlobalScope;
            na = ((ld = globalThis.process) == null ? void 0 : (md = ld.versions) == null ? void 0 : md.node) && ((nd = globalThis.process) == null ? void 0 : nd.type) != "renderer";
            ra = qa = false;
            c.onRuntimeInitialized = function() {
              qa = true;
              if (ra && typeof c.onModuleLoaded === "function") c.onModuleLoaded(c);
            };
            c.onModuleParsed = function() {
              ra = true;
              if (qa && typeof c.onModuleLoaded === "function") c.onModuleLoaded(c);
            };
            c.isVersionSupported = Od;
            typeof __filename != "undefined" ? m = __filename : ha && (m = self.location.href);
            Y = "";
            if (na) sa = require("node:fs"), Y = __dirname + "/", da = function(a) {
              a = X(a) ? new URL(a) : a;
              return sa.readFileSync(a);
            }, oa = function(a, b) {
              b = b === void 0 ? true : b;
              var d;
              return (0, $jscomp.asyncExecutePromiseGeneratorProgram)(function(n) {
                a = X(a) ? new URL(a) : a;
                d = sa.readFileSync(a, b ? void 0 : "utf8");
                return n.return(d);
              });
            }, process.argv.length > 1 && process.argv[1].replace(/\\/g, "/"), process.argv.slice(2);
            else if (kd || ha) {
              try {
                Y = new URL(".", m).href;
              } catch (a) {
              }
              ha && (da = function(a) {
                var b = new XMLHttpRequest();
                b.open("GET", a, false);
                b.responseType = "arraybuffer";
                b.send(null);
                return new Uint8Array(b.response);
              });
              oa = function(a) {
                var b;
                return (0, $jscomp.asyncExecutePromiseGeneratorProgram)(function(d) {
                  if (d.getNextAddressJsc() == 1) return X(a) ? d.return(new Promise(function(n, e) {
                    var w = new XMLHttpRequest();
                    w.open("GET", a, true);
                    w.responseType = "arraybuffer";
                    w.onload = function() {
                      w.status == 200 || w.status == 0 && w.response ? n(w.response) : e(w.status);
                    };
                    w.onerror = e;
                    w.send(null);
                  })) : d.yield(fetch(a, { credentials: "same-origin" }), 2);
                  b = d.getYieldResultJsc();
                  if (b.ok) return d.return(b.arrayBuffer());
                  throw Error(b.status + " : " + b.url);
                });
              };
            }
            console.log.bind(console);
            T = console.error.bind(console);
            ka = false;
            X = function(a) {
              return a.startsWith("file://");
            };
            ta = function() {
            };
            od = function() {
              return ta.apply(this, arguments) || this;
            };
            $jscomp.inherits(od, ta);
            la = false;
            Z = function(a) {
              for (; a.length > 0; ) a.shift()(c);
            };
            ea = [];
            fa = [];
            L = function(a) {
              this.excPtr = a;
              this.ptr = a - 24;
            };
            L.prototype.set_type = function(a) {
              S[this.ptr + 4 >> 2] = a;
            };
            L.prototype.get_type = function() {
              return S[this.ptr + 4 >> 2];
            };
            L.prototype.set_destructor = function(a) {
              S[this.ptr + 8 >> 2] = a;
            };
            L.prototype.get_destructor = function() {
              return S[this.ptr + 8 >> 2];
            };
            L.prototype.set_caught = function(a) {
              P[this.ptr + 12] = a ? 1 : 0;
            };
            L.prototype.get_caught = function() {
              return P[this.ptr + 12] != 0;
            };
            L.prototype.set_rethrown = function(a) {
              P[this.ptr + 13] = a ? 1 : 0;
            };
            L.prototype.get_rethrown = function() {
              return P[this.ptr + 13] != 0;
            };
            L.prototype.init = function(a, b) {
              this.set_adjusted_ptr(0);
              this.set_type(a);
              this.set_destructor(b);
            };
            L.prototype.set_adjusted_ptr = function(a) {
              S[this.ptr + 16 >> 2] = a;
            };
            L.prototype.get_adjusted_ptr = function() {
              return S[this.ptr + 16 >> 2];
            };
            pd = 0;
            qd = function(a) {
              U();
            };
            rd = function(a, b, d) {
              new L(a).init(b, d);
              pd++;
              qd(a);
            };
            sd = function() {
              return U("");
            };
            td = function() {
              return 2147483648;
            };
            ua = function(a, b) {
              return Math.ceil(a / b) * b;
            };
            ud = function(a) {
              var b = ba.buffer.byteLength;
              try {
                return ba.grow((a - b + 65535) / 65536 | 0), id(), 1;
              } catch (d) {
              }
            };
            vd = function(a) {
              var b = pa.length;
              a >>>= 0;
              var d = td();
              if (a > d) return false;
              for (var n = 1; n <= 4; n *= 2) {
                var e = b * (1 + 0.2 / n);
                e = Math.min(e, a + 100663296);
                e = Math.min(d, ua(Math.max(a, e), 65536));
                if (ud(e)) return true;
              }
              return false;
            };
            wd = function(a) {
              for (var b = 0, d = 0; d < a.length; ++d) {
                var n = a.charCodeAt(d);
                n <= 127 ? b++ : n <= 2047 ? b += 2 : n >= 55296 && n <= 57343 ? (b += 4, ++d) : b += 3;
              }
              return b;
            };
            xd = function(a, b, d, n) {
              if (!(n > 0)) return 0;
              var e = d;
              n = d + n - 1;
              for (var w = 0; w < a.length; ++w) {
                var G = a.codePointAt(w);
                if (G <= 127) {
                  if (d >= n) break;
                  b[d++] = G;
                } else if (G <= 2047) {
                  if (d + 1 >= n) break;
                  b[d++] = 192 | G >> 6;
                  b[d++] = 128 | G & 63;
                } else if (G <= 65535) {
                  if (d + 2 >= n) break;
                  b[d++] = 224 | G >> 12;
                  b[d++] = 128 | G >> 6 & 63;
                  b[d++] = 128 | G & 63;
                } else {
                  if (d + 3 >= n) break;
                  b[d++] = 240 | G >> 18;
                  b[d++] = 128 | G >> 12 & 63;
                  b[d++] = 128 | G >> 6 & 63;
                  b[d++] = 128 | G & 63;
                  w++;
                }
              }
              b[d] = 0;
              return d - e;
            };
            Oa = function(a, b, d) {
              d = d > 0 ? d : wd(a) + 1;
              d = Array(d);
              a = xd(a, d, 0, d.length);
              b && (d.length = a);
              return d;
            };
            va = globalThis.TextDecoder && new TextDecoder();
            yd = function(a, b, d, n) {
              d = b + d;
              if (n) return d;
              for (; a[b] && !(b >= d); ) ++b;
              return b;
            };
            zd = function(a, b, d, n) {
              b = b === void 0 ? 0 : b;
              d = yd(a, b, d, n);
              if (d - b > 16 && a.buffer && va) return va.decode(a.subarray(b, d));
              for (n = ""; b < d; ) {
                var e = a[b++];
                if (e & 128) {
                  var w = a[b++] & 63;
                  if ((e & 224) == 192) n += String.fromCharCode((e & 31) << 6 | w);
                  else {
                    var G = a[b++] & 63;
                    e = (e & 240) == 224 ? (e & 15) << 12 | w << 6 | G : (e & 7) << 18 | w << 12 | G << 6 | a[b++] & 63;
                    e < 65536 ? n += String.fromCharCode(e) : (e -= 65536, n += String.fromCharCode(55296 | e >> 10, 56320 | e & 1023));
                  }
                } else n += String.fromCharCode(e);
              }
              return n;
            };
            ia = function(a, b, d) {
              return a ? zd(pa, a, b, d) : "";
            };
            ma = [];
            Ad = function(a) {
              return ma.push(a);
            };
            c.printErr && (T = c.printErr);
            c.wasmBinary && (W = c.wasmBinary);
            if (V = c.preInit) for (typeof V == "function" && (c.preInit = V = [V]); V.length > 0; ) V.shift()();
            jd = { a: rd, c: sd, b: vd };
            return l.yield(Jd(), 2);
          }
          if (l.getNextAddressJsc() != 3) return aa = l.getYieldResultJsc(), l.yield(
            Gd(),
            3
          );
          y.prototype = Object.create(y.prototype);
          y.prototype.constructor = y;
          y.prototype.__class__ = y;
          y.__cache__ = {};
          c.WrapperObject = y;
          c.getCache = C;
          c.wrapPointer = N;
          c.castObject = Fd;
          c.NULL = N(0);
          c.destroy = Ed;
          c.compare = Dd;
          c.getPointer = Cd;
          c.getClass = Bd;
          u = { buffer: 0, size: 0, pos: 0, temps: [], needed: 0, prepare: function() {
            if (u.needed) {
              for (var a = 0; a < u.temps.length; a++) c._webidl_free(u.temps[a]);
              u.temps.length = 0;
              c._webidl_free(u.buffer);
              u.buffer = 0;
              u.size += u.needed;
              u.needed = 0;
            }
            u.buffer || (u.size += 128, u.buffer = c._webidl_malloc(u.size), u.buffer || U(void 0));
            u.pos = 0;
          }, alloc: function(a, b) {
            u.buffer || U(void 0);
            a = a.length * b.BYTES_PER_ELEMENT;
            a = ua(a, 8);
            u.pos + a >= u.size ? (a > 0 || U(void 0), u.needed += a, b = c._webidl_malloc(a), u.temps.push(b)) : (b = u.buffer + u.pos, u.pos += a);
            return b;
          } };
          Q.prototype = Object.create(y.prototype);
          Q.prototype.constructor = Q;
          Q.prototype.__class__ = Q;
          Q.__cache__ = {};
          c.VoidPtr = Q;
          Q.prototype.__destroy__ = Q.prototype.__destroy__ = function() {
            Pa(this.ptr);
          };
          M.prototype = Object.create(y.prototype);
          M.prototype.constructor = M;
          M.prototype.__class__ = M;
          M.__cache__ = {};
          c.DecoderBuffer = M;
          M.prototype.Init = M.prototype.Init = function(a, b) {
            var d = this.ptr;
            u.prepare();
            typeof a == "object" && (a = ja(a));
            b && typeof b === "object" && (b = b.ptr);
            Qa(d, a, b);
          };
          M.prototype.__destroy__ = M.prototype.__destroy__ = function() {
            Ra(this.ptr);
          };
          K.prototype = Object.create(y.prototype);
          K.prototype.constructor = K;
          K.prototype.__class__ = K;
          K.__cache__ = {};
          c.AttributeTransformData = K;
          K.prototype.transform_type = K.prototype.transform_type = function() {
            return Sa(this.ptr);
          };
          K.prototype.__destroy__ = K.prototype.__destroy__ = function() {
            Ta(this.ptr);
          };
          O.prototype = Object.create(y.prototype);
          O.prototype.constructor = O;
          O.prototype.__class__ = O;
          O.__cache__ = {};
          c.GeometryAttribute = O;
          O.prototype.__destroy__ = O.prototype.__destroy__ = function() {
            Ua(this.ptr);
          };
          x.prototype = Object.create(y.prototype);
          x.prototype.constructor = x;
          x.prototype.__class__ = x;
          x.__cache__ = {};
          c.PointAttribute = x;
          x.prototype.size = x.prototype.size = function() {
            return Va(this.ptr);
          };
          x.prototype.GetAttributeTransformData = x.prototype.GetAttributeTransformData = function() {
            return N(
              Wa(this.ptr),
              K
            );
          };
          x.prototype.attribute_type = x.prototype.attribute_type = function() {
            return Xa(this.ptr);
          };
          x.prototype.data_type = x.prototype.data_type = function() {
            return Ya(this.ptr);
          };
          x.prototype.num_components = x.prototype.num_components = function() {
            return Za(this.ptr);
          };
          x.prototype.normalized = x.prototype.normalized = function() {
            return !!$a(this.ptr);
          };
          x.prototype.byte_stride = x.prototype.byte_stride = function() {
            return ab(this.ptr);
          };
          x.prototype.byte_offset = x.prototype.byte_offset = function() {
            return bb(this.ptr);
          };
          x.prototype.unique_id = x.prototype.unique_id = function() {
            return cb(this.ptr);
          };
          x.prototype.__destroy__ = x.prototype.__destroy__ = function() {
            db(this.ptr);
          };
          F.prototype = Object.create(y.prototype);
          F.prototype.constructor = F;
          F.prototype.__class__ = F;
          F.__cache__ = {};
          c.AttributeQuantizationTransform = F;
          F.prototype.InitFromAttribute = F.prototype.InitFromAttribute = function(a) {
            var b = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            return !!eb(b, a);
          };
          F.prototype.quantization_bits = F.prototype.quantization_bits = function() {
            return fb(this.ptr);
          };
          F.prototype.min_value = F.prototype.min_value = function(a) {
            var b = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            return gb(b, a);
          };
          F.prototype.range = F.prototype.range = function() {
            return hb(this.ptr);
          };
          F.prototype.__destroy__ = F.prototype.__destroy__ = function() {
            ib(this.ptr);
          };
          J.prototype = Object.create(y.prototype);
          J.prototype.constructor = J;
          J.prototype.__class__ = J;
          J.__cache__ = {};
          c.AttributeOctahedronTransform = J;
          J.prototype.InitFromAttribute = J.prototype.InitFromAttribute = function(a) {
            var b = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            return !!jb(
              b,
              a
            );
          };
          J.prototype.quantization_bits = J.prototype.quantization_bits = function() {
            return kb(this.ptr);
          };
          J.prototype.__destroy__ = J.prototype.__destroy__ = function() {
            lb(this.ptr);
          };
          I.prototype = Object.create(y.prototype);
          I.prototype.constructor = I;
          I.prototype.__class__ = I;
          I.__cache__ = {};
          c.PointCloud = I;
          I.prototype.num_attributes = I.prototype.num_attributes = function() {
            return mb(this.ptr);
          };
          I.prototype.num_points = I.prototype.num_points = function() {
            return nb(this.ptr);
          };
          I.prototype.__destroy__ = I.prototype.__destroy__ = function() {
            ob(this.ptr);
          };
          D.prototype = Object.create(y.prototype);
          D.prototype.constructor = D;
          D.prototype.__class__ = D;
          D.__cache__ = {};
          c.Mesh = D;
          D.prototype.num_faces = D.prototype.num_faces = function() {
            return pb(this.ptr);
          };
          D.prototype.num_attributes = D.prototype.num_attributes = function() {
            return qb(this.ptr);
          };
          D.prototype.num_points = D.prototype.num_points = function() {
            return rb(this.ptr);
          };
          D.prototype.__destroy__ = D.prototype.__destroy__ = function() {
            sb(this.ptr);
          };
          H.prototype = Object.create(y.prototype);
          H.prototype.constructor = H;
          H.prototype.__class__ = H;
          H.__cache__ = {};
          c.Metadata = H;
          H.prototype.__destroy__ = H.prototype.__destroy__ = function() {
            tb(this.ptr);
          };
          z.prototype = Object.create(y.prototype);
          z.prototype.constructor = z;
          z.prototype.__class__ = z;
          z.__cache__ = {};
          c.Status = z;
          z.prototype.code = z.prototype.code = function() {
            return ub(this.ptr);
          };
          z.prototype.ok = z.prototype.ok = function() {
            return !!vb(this.ptr);
          };
          z.prototype.error_msg = z.prototype.error_msg = function() {
            return ia(wb(this.ptr));
          };
          z.prototype.__destroy__ = z.prototype.__destroy__ = function() {
            xb(this.ptr);
          };
          B.prototype = Object.create(y.prototype);
          B.prototype.constructor = B;
          B.prototype.__class__ = B;
          B.__cache__ = {};
          c.DracoFloat32Array = B;
          B.prototype.GetValue = B.prototype.GetValue = function(a) {
            var b = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            return yb(b, a);
          };
          B.prototype.size = B.prototype.size = function() {
            return zb(this.ptr);
          };
          B.prototype.__destroy__ = B.prototype.__destroy__ = function() {
            Ab(this.ptr);
          };
          E.prototype = Object.create(y.prototype);
          E.prototype.constructor = E;
          E.prototype.__class__ = E;
          E.__cache__ = {};
          c.DracoInt8Array = E;
          E.prototype.GetValue = E.prototype.GetValue = function(a) {
            var b = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            return Bb(b, a);
          };
          E.prototype.size = E.prototype.size = function() {
            return Cb(this.ptr);
          };
          E.prototype.__destroy__ = E.prototype.__destroy__ = function() {
            Db(this.ptr);
          };
          A.prototype = Object.create(y.prototype);
          A.prototype.constructor = A;
          A.prototype.__class__ = A;
          A.__cache__ = {};
          c.DracoUInt8Array = A;
          A.prototype.GetValue = A.prototype.GetValue = function(a) {
            var b = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            return Eb(b, a);
          };
          A.prototype.size = A.prototype.size = function() {
            return Fb(this.ptr);
          };
          A.prototype.__destroy__ = A.prototype.__destroy__ = function() {
            Gb(this.ptr);
          };
          v.prototype = Object.create(y.prototype);
          v.prototype.constructor = v;
          v.prototype.__class__ = v;
          v.__cache__ = {};
          c.DracoInt16Array = v;
          v.prototype.GetValue = v.prototype.GetValue = function(a) {
            var b = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            return Hb(b, a);
          };
          v.prototype.size = v.prototype.size = function() {
            return Ib(this.ptr);
          };
          v.prototype.__destroy__ = v.prototype.__destroy__ = function() {
            Jb(this.ptr);
          };
          t.prototype = Object.create(y.prototype);
          t.prototype.constructor = t;
          t.prototype.__class__ = t;
          t.__cache__ = {};
          c.DracoUInt16Array = t;
          t.prototype.GetValue = t.prototype.GetValue = function(a) {
            var b = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            return Kb(b, a);
          };
          t.prototype.size = t.prototype.size = function() {
            return Lb(this.ptr);
          };
          t.prototype.__destroy__ = t.prototype.__destroy__ = function() {
            Mb(this.ptr);
          };
          p.prototype = Object.create(y.prototype);
          p.prototype.constructor = p;
          p.prototype.__class__ = p;
          p.__cache__ = {};
          c.DracoInt32Array = p;
          p.prototype.GetValue = p.prototype.GetValue = function(a) {
            var b = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            return Nb(b, a);
          };
          p.prototype.size = p.prototype.size = function() {
            return Ob(this.ptr);
          };
          p.prototype.__destroy__ = p.prototype.__destroy__ = function() {
            Pb(this.ptr);
          };
          k.prototype = Object.create(y.prototype);
          k.prototype.constructor = k;
          k.prototype.__class__ = k;
          k.__cache__ = {};
          c.DracoUInt32Array = k;
          k.prototype.GetValue = k.prototype.GetValue = function(a) {
            var b = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            return Qb(b, a);
          };
          k.prototype.size = k.prototype.size = function() {
            return Rb(this.ptr);
          };
          k.prototype.__destroy__ = k.prototype.__destroy__ = function() {
            Sb(this.ptr);
          };
          r.prototype = Object.create(y.prototype);
          r.prototype.constructor = r;
          r.prototype.__class__ = r;
          r.__cache__ = {};
          c.MetadataQuerier = r;
          r.prototype.HasEntry = r.prototype.HasEntry = function(a, b) {
            var d = this.ptr;
            u.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b = b && typeof b === "object" ? b.ptr : R(b);
            return !!Tb(d, a, b);
          };
          r.prototype.GetIntEntry = r.prototype.GetIntEntry = function(a, b) {
            var d = this.ptr;
            u.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b = b && typeof b === "object" ? b.ptr : R(b);
            return Ub(d, a, b);
          };
          r.prototype.GetIntEntryArray = r.prototype.GetIntEntryArray = function(a, b, d) {
            var n = this.ptr;
            u.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b = b && typeof b === "object" ? b.ptr : R(b);
            d && typeof d === "object" && (d = d.ptr);
            Vb(n, a, b, d);
          };
          r.prototype.GetDoubleEntry = r.prototype.GetDoubleEntry = function(a, b) {
            var d = this.ptr;
            u.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b = b && typeof b === "object" ? b.ptr : R(b);
            return Wb(d, a, b);
          };
          r.prototype.GetStringEntry = r.prototype.GetStringEntry = function(a, b) {
            var d = this.ptr;
            u.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b = b && typeof b === "object" ? b.ptr : R(b);
            return ia(Xb(d, a, b));
          };
          r.prototype.NumEntries = r.prototype.NumEntries = function(a) {
            var b = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            return Yb(b, a);
          };
          r.prototype.GetEntryName = r.prototype.GetEntryName = function(a, b) {
            var d = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            return ia(Zb(d, a, b));
          };
          r.prototype.__destroy__ = r.prototype.__destroy__ = function() {
            $b(this.ptr);
          };
          g.prototype = Object.create(y.prototype);
          g.prototype.constructor = g;
          g.prototype.__class__ = g;
          g.__cache__ = {};
          c.Decoder = g;
          g.prototype.DecodeArrayToPointCloud = g.prototype.DecodeArrayToPointCloud = function(a, b, d) {
            var n = this.ptr;
            u.prepare();
            typeof a == "object" && (a = ja(a));
            b && typeof b === "object" && (b = b.ptr);
            d && typeof d === "object" && (d = d.ptr);
            return N(ac(n, a, b, d), z);
          };
          g.prototype.DecodeArrayToMesh = g.prototype.DecodeArrayToMesh = function(a, b, d) {
            var n = this.ptr;
            u.prepare();
            typeof a == "object" && (a = ja(a));
            b && typeof b === "object" && (b = b.ptr);
            d && typeof d === "object" && (d = d.ptr);
            return N(bc(n, a, b, d), z);
          };
          g.prototype.GetAttributeId = g.prototype.GetAttributeId = function(a, b) {
            var d = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            return cc(d, a, b);
          };
          g.prototype.GetAttributeIdByName = g.prototype.GetAttributeIdByName = function(a, b) {
            var d = this.ptr;
            u.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b = b && typeof b === "object" ? b.ptr : R(b);
            return dc(d, a, b);
          };
          g.prototype.GetAttributeIdByMetadataEntry = g.prototype.GetAttributeIdByMetadataEntry = function(a, b, d) {
            var n = this.ptr;
            u.prepare();
            a && typeof a === "object" && (a = a.ptr);
            b = b && typeof b === "object" ? b.ptr : R(b);
            d = d && typeof d === "object" ? d.ptr : R(d);
            return ec(n, a, b, d);
          };
          g.prototype.GetAttribute = g.prototype.GetAttribute = function(a, b) {
            var d = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            return N(fc(d, a, b), x);
          };
          g.prototype.GetAttributeByUniqueId = g.prototype.GetAttributeByUniqueId = function(a, b) {
            var d = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            return N(
              hc(d, a, b),
              x
            );
          };
          g.prototype.GetMetadata = g.prototype.GetMetadata = function(a) {
            var b = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            return N(ic(b, a), H);
          };
          g.prototype.GetAttributeMetadata = g.prototype.GetAttributeMetadata = function(a, b) {
            var d = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            return N(jc(d, a, b), H);
          };
          g.prototype.GetFaceFromMesh = g.prototype.GetFaceFromMesh = function(a, b, d) {
            var n = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            d && typeof d === "object" && (d = d.ptr);
            return !!kc(n, a, b, d);
          };
          g.prototype.GetTriangleStripsFromMesh = g.prototype.GetTriangleStripsFromMesh = function(a, b) {
            var d = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            return lc(d, a, b);
          };
          g.prototype.GetTrianglesUInt16Array = g.prototype.GetTrianglesUInt16Array = function(a, b, d) {
            var n = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            d && typeof d === "object" && (d = d.ptr);
            return !!mc(n, a, b, d);
          };
          g.prototype.GetTrianglesUInt32Array = g.prototype.GetTrianglesUInt32Array = function(a, b, d) {
            var n = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            d && typeof d === "object" && (d = d.ptr);
            return !!nc(n, a, b, d);
          };
          g.prototype.GetAttributeFloat = g.prototype.GetAttributeFloat = function(a, b, d) {
            var n = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            d && typeof d === "object" && (d = d.ptr);
            return !!oc(n, a, b, d);
          };
          g.prototype.GetAttributeFloatForAllPoints = g.prototype.GetAttributeFloatForAllPoints = function(a, b, d) {
            var n = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            d && typeof d === "object" && (d = d.ptr);
            return !!pc(n, a, b, d);
          };
          g.prototype.GetAttributeIntForAllPoints = g.prototype.GetAttributeIntForAllPoints = function(a, b, d) {
            var n = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            d && typeof d === "object" && (d = d.ptr);
            return !!qc(n, a, b, d);
          };
          g.prototype.GetAttributeInt8ForAllPoints = g.prototype.GetAttributeInt8ForAllPoints = function(a, b, d) {
            var n = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            d && typeof d === "object" && (d = d.ptr);
            return !!rc(n, a, b, d);
          };
          g.prototype.GetAttributeUInt8ForAllPoints = g.prototype.GetAttributeUInt8ForAllPoints = function(a, b, d) {
            var n = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            d && typeof d === "object" && (d = d.ptr);
            return !!sc(n, a, b, d);
          };
          g.prototype.GetAttributeInt16ForAllPoints = g.prototype.GetAttributeInt16ForAllPoints = function(a, b, d) {
            var n = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            d && typeof d === "object" && (d = d.ptr);
            return !!tc(n, a, b, d);
          };
          g.prototype.GetAttributeUInt16ForAllPoints = g.prototype.GetAttributeUInt16ForAllPoints = function(a, b, d) {
            var n = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            d && typeof d === "object" && (d = d.ptr);
            return !!uc(n, a, b, d);
          };
          g.prototype.GetAttributeInt32ForAllPoints = g.prototype.GetAttributeInt32ForAllPoints = function(a, b, d) {
            var n = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            d && typeof d === "object" && (d = d.ptr);
            return !!vc(
              n,
              a,
              b,
              d
            );
          };
          g.prototype.GetAttributeUInt32ForAllPoints = g.prototype.GetAttributeUInt32ForAllPoints = function(a, b, d) {
            var n = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            d && typeof d === "object" && (d = d.ptr);
            return !!wc(n, a, b, d);
          };
          g.prototype.GetAttributeDataArrayForAllPoints = g.prototype.GetAttributeDataArrayForAllPoints = function(a, b, d, n, e) {
            var w = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            d && typeof d === "object" && (d = d.ptr);
            n && typeof n === "object" && (n = n.ptr);
            e && typeof e === "object" && (e = e.ptr);
            return !!xc(w, a, b, d, n, e);
          };
          g.prototype.SkipAttributeTransform = g.prototype.SkipAttributeTransform = function(a) {
            var b = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            yc(b, a);
          };
          g.prototype.GetEncodedGeometryType_Deprecated = g.prototype.GetEncodedGeometryType_Deprecated = function(a) {
            var b = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            return zc(b, a);
          };
          g.prototype.DecodeBufferToPointCloud = g.prototype.DecodeBufferToPointCloud = function(a, b) {
            var d = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            return N(Ac(d, a, b), z);
          };
          g.prototype.DecodeBufferToMesh = g.prototype.DecodeBufferToMesh = function(a, b) {
            var d = this.ptr;
            a && typeof a === "object" && (a = a.ptr);
            b && typeof b === "object" && (b = b.ptr);
            return N(Bc(d, a, b), z);
          };
          g.prototype.__destroy__ = g.prototype.__destroy__ = function() {
            Cc(this.ptr);
          };
          (function() {
            function a() {
              c.ATTRIBUTE_INVALID_TRANSFORM = Dc();
              c.ATTRIBUTE_NO_TRANSFORM = Ec();
              c.ATTRIBUTE_QUANTIZATION_TRANSFORM = Fc();
              c.ATTRIBUTE_OCTAHEDRON_TRANSFORM = Gc();
              c.INVALID = Hc();
              c.POSITION = Ic();
              c.NORMAL = Jc();
              c.COLOR = Kc();
              c.TEX_COORD = Lc();
              c.GENERIC = Mc();
              c.INVALID_GEOMETRY_TYPE = Nc();
              c.POINT_CLOUD = Oc();
              c.TRIANGULAR_MESH = Pc();
              c.DT_INVALID = Qc();
              c.DT_INT8 = Rc();
              c.DT_UINT8 = Sc();
              c.DT_INT16 = Tc();
              c.DT_UINT16 = Uc();
              c.DT_INT32 = Vc();
              c.DT_UINT32 = Wc();
              c.DT_INT64 = Xc();
              c.DT_UINT64 = Yc();
              c.DT_FLOAT32 = Zc();
              c.DT_FLOAT64 = $c();
              c.DT_BOOL = ad();
              c.DT_TYPES_COUNT = bd();
              c.OK = cd();
              c.DRACO_ERROR = dd();
              c.IO_ERROR = ed();
              c.INVALID_PARAMETER = fd();
              c.UNSUPPORTED_VERSION = gd();
              c.UNKNOWN_VERSION = hd();
            }
            la ? a() : Ad(a);
          })();
          c.Decoder.prototype.GetEncodedGeometryType = function(a) {
            if (a.__class__ && a.__class__ === c.DecoderBuffer) return c.Decoder.prototype.GetEncodedGeometryType_Deprecated(a);
            if (a.byteLength < 8) return c.INVALID_GEOMETRY_TYPE;
            switch (a[7]) {
              case 0:
                return c.POINT_CLOUD;
              case 1:
                return c.TRIANGULAR_MESH;
              default:
                return c.INVALID_GEOMETRY_TYPE;
            }
          };
          if (typeof c.onModuleParsed === "function") c.onModuleParsed();
          return l.return(c);
        });
      };
    })();
    typeof exports2 === "object" && typeof module2 === "object" ? (module2.exports = DracoDecoderModule, module2.exports.default = DracoDecoderModule) : typeof define === "function" && define.amd && define([], function() {
      return DracoDecoderModule;
    });
  }
});

// node_modules/draco3dgltf/draco3dgltf.js
var require_draco3dgltf = __commonJS({
  "node_modules/draco3dgltf/draco3dgltf.js"(exports2, module2) {
    var createEncoderModule = require_draco_encoder_gltf_nodejs();
    var createDecoderModule2 = require_draco_decoder_gltf_nodejs();
    module2.exports = {
      createEncoderModule,
      createDecoderModule: createDecoderModule2
    };
  }
});

// node_modules/meshoptimizer/meshopt_encoder.js
var MeshoptEncoder;
var init_meshopt_encoder = __esm({
  "node_modules/meshoptimizer/meshopt_encoder.js"() {
    MeshoptEncoder = (function() {
      var wasm = "b9H79Tebbbe9ok9Geueu9Geub9Gbb9Gruuuuuuueu9Gvuuuuueu9Gduueu9Gluuuueu9Gvuuuuub9Gouuuuuub9Gluuuub9GiuuueuiE8AdilveoveovrrwrrrDDoDrbqqbelve9Weiiviebeoweuecj:Gdkr:PlCo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8F9TW79O9V9Wt9FW9U9J9V9KW9wWVtW949c919M9MWV9mW4W2be8A9TW79O9V9Wt9FW9U9J9V9KW9wWVtW949c919M9MWVbd8F9TW79O9V9Wt9FW9U9J9V9KW9wWVtW949c919M9MWV9c9V919U9KbiE9TW79O9V9Wt9FW9U9J9V9KW9wWVtW949wWV79P9V9UblY9TW79O9V9Wt9FW9U9J9V9KW69U9KW949c919M9MWVbv8E9TW79O9V9Wt9FW9U9J9V9KW69U9KW949c919M9MWV9c9V919U9Kbo8A9TW79O9V9Wt9FW9U9J9V9KW69U9KW949wWV79P9V9UbrE9TW79O9V9Wt9FW9U9J9V9KW69U9KW949tWG91W9U9JWbwa9TW79O9V9Wt9FW9U9J9V9KW69U9KW949tWG91W9U9JW9c9V919U9KbDL9TW79O9V9Wt9FW9U9J9V9KWS9P2tWV9p9JtbqK9TW79O9V9Wt9FW9U9J9V9KWS9P2tWV9r919HtbkL9TW79O9V9Wt9FW9U9J9V9KWS9P2tWVT949WbxY9TW79O9V9Wt9FW9U9J9V9KWS9P2tWVJ9V29VVbmE9TW79O9V9Wt9F9V9Wt9P9T9P96W9wWVtW94J9H9J9OWbza9TW79O9V9Wt9F9V9Wt9P9T9P96W9wWVtW94J9H9J9OW9ttV9P9WbHa9TW79O9V9Wt9F9V9Wt9P9T9P96W9wWVtW94SWt9J9O9sW9T9H9WbOK9TW79O9V9Wt9F79W9Ht9P9H29t9VVt9sW9T9H9WbAl79IV9RbXDwebcekdKYq:Nf8Adbk;wadhud9:8Jjjjjbc;qw9Rgr8KjjjjbcbhwdnaeTmbabcbyd;i:I:cjbaoaocb9iEgDc:GeV86bbarc;adfcbcjdz:xjjjb8AdnaiTmbarc;adfadalz:wjjjb8Akarc;abfalfcbcbcjdal9RalcFe0Ez:xjjjb8Aarc;abfarc;adfalz:wjjjb8Aar9cb83iUar9cb83i8War9cb83iyar9cb83iaar9cb83iKar9cb83izar9cb83iwar9cb83ibcj;abal9Uc;WFbGcjdalca0Ehqdnaicd6mbavcd9imbaDTmbadcefhkaqci2gxal2hmarc;alfclfhParc;qlfceVhsarc;qofclVhzcbhHincdhOcbhAdnavci6mbar9cb83i;Ooar9cb83i;Goar9cb83i;yoar9cb83i;qoadaHfgoybbhCcbhXincbhwcbhQdninaoalfhLaoybbgKaC7aQVhQawcP0meaLhoaKhCawcefgwaXfai6mbkkcbhCarc;qofhwincwhYcwh8AdnaQaC93gocFeGgEcs0mbclh8AaEci0mbcdcbaEEh8Akdnaocw4cFeGgEcs0mbclhYaEci0mbcdcbaEEhYkaYa8AfhEawydbh3cwhYcwh8Adnaocz4cFeGg5cs0mbclh8Aa5ci0mbcdcba5Eh8AkaEa3fhEdnaocFFFFb0mbclhYaocFFF8F0mbcbcdaocjjjw6EhYkawaEa8AfaYfBdbawclfhwaCcefgCcw9hmbkaLhoaKhCaXczfgXai6mbkcbhocehwazhQinawaoaQydbarc;qofaocdtfydb6EhoaQclfhQawcefgwcw9hmbkaoclthAcihOkcbhEarc;qlfcbcjdz:xjjjb8AarcbBd;ilar9cb83i;aladh8Eaqh8Fakh3inarc;qlfadaEaEcb9h9Ral2falz:wjjjb8Aaia8Faia8F6EhadnaqaiaE9RaEaqfai6EgKcsfc9WGgoaK9nmbarc;qofaKfcbaoaK9Rz:xjjjb8AkadaEal2fhhcbhginagaAVcl4hXarc;alfagcdtfh8JaHh8Kcbh8Lina8LaHfhwdndndndndndndnagPlbedibkaKTmvahawfhoarc;qlfawfRbbhQarc;qofhwaahCinawaoRbbgYaQ9RgQcetaQcKtc8F91786bbawcefhwaoalfhoaYhQaEaCcufgC9hmbxvkkaKTmla8Kc9:Ghoa8LcitcwGh8Aarc;qlfawceVfRbbcwtarc;qlfawc9:GfRbbVhQarc;qofhwaahCinawa3aofRbbcwta8EaofRbbVgYaQ9RgQcetaQcztc8F917cFFiGa8A486bbaoalfhoawcefhwaYhQaEaCcufgC9hmbxlkkasa8Kc98GgQfhoa3aQfhYarc;qlfawc98GgQfRbbhCcwhwinaoRbbawtaCVhCaocefhoawcwfgwca9hmbxdkkaKTmdxekaKTmea8Lcith5ahaQfh8AcbhLina8ARbbhQcwhoaYhwinawRbbaotaQVhQawcefhwaocwfgoca9hmbkarc;qofaLfaQaC7aX93a5486bbaYalfhYa8Aalfh8AaQhCaLcefgLaK9hmbkka8Jydbh8AcbhLarc;qofhoincdhQcbhwinaQaoawfRbbcb9hfhQawcefgwcz9hmbkclhCcbhwinaCaoawfRbbcd0fhCawcefgwcz9hmbkcwhYcbhwinaYaoawfRbbcP0fhYawcefgwcz9hmbkaQaCaQaC6EgwaYawaY6Egwczawcz6Ea8Afh8AaoczfhoaLczfgLaK6mbka8Ja8ABdbka8Kcefh8Ka8Lcefg8Lcl9hmbkagcefggaO9hmbka8Eamfh8Ea8Faxfh8Fa3amfh3aEaxfgEai6mbkcbhocehwaPhQinawaoaQydbarc;alfaocdtfydb6EhoaQclfhQaOawcefgw9hmbkaraHcd4faAcdVaoaocdSE86bbaHclfgHal6mbkkabaefhgabcefhoalcd4g8McbaDEhkadcefh8Narc;abfceVhecbhmdndninaiam9nmearc;qofcbcjdz:xjjjb8Aagao9Rak6mdadamal2gwfhxcbhHa8Nawfhzaocbakz:xjjjbg8Fakfh3aqaiam9Ramaqfai6Egscsfgocl4cifcd4hOaoc9WGg8JThPindndndndndndndndndndnaDTmbaraHcd4fRbbgQciGPlbedlbkasTmdaxaHfhoarc;abfaHfRbbhQarc;qofhwashCinawaoRbbgYaQ9RgQcetaQcKtc8F91786bbawcefhwaoalfhoaYhQaCcufgCmbxikkasTmiaHcitcwGh8Aarc;abfaHceVfRbbcwtarc;abfaHc9:GgofRbbVhQaxaofhoarc;qofhwashCinawao8VbbgYaQ9RgQcetaQcztc8F917cFFiGa8A486bbawcefhwaoalfhoaYhQaCcufgCmbxikkaeaHc98Gg8Afhoaza8AfhYarc;abfa8AfRbbhCcwhwinaoRbbawtaCVhCaocefhoawcwfgwca9hmbkasTmdaQcl4hKaHcitcKGhEaxa8Afh8AcbhLina8ARbbhQcwhoaYhwinawRbbaotaQVhQawcefhwaocwfgoca9hmbkarc;qofaLfaQaC7aK93aE486bbaYalfhYa8Aalfh8AaQhCaLcefgLas9hmbkkaDmbcbhoxlka8JTmbcbhodninarc;qofaofgwcwf8Pibaw8Pib:e9qTmeaoczfgoa8J9pmdxbkkdnavmbcehoxikcbh8AaOhLaOhKinarc;qofa8Afgocwf8Pibhyao8Pibh8PcdhQcbhwinaQaoawfRbbcb9hfhQawcefgwcz9hmbkclhCcbhwinaCaoawfRbbcd0fhCawcefgwcz9hmbkcwhYcbhwinaYaoawfRbbcP0fhYawcefgwcz9hmbkaQaCaQaC6EgoaYaoaY6Egoczaocz6EaKfhKaocucbaya8P:e9cb9sEgwaoaw6EaLfhLa8Aczfg8Aa8J9pmdxbkka8FaHcd4fgoaoRbbcdaHcetcoGtV86bbxikdnaLas6mbaKas6mba8FaHcd4fgoaoRbbciaHcetcoGtV86bbaga39Ras6mra3arc;qofasz:wjjjbasfh3xikaLaK9phoka8FaHcd4fgwawRbbaoaHcetcoGtV86bbkaga39RaO6mla3cbaOz:xjjjbgaaOfhKdndna8JmbaPhoxekdnagaK9RcK9pmbaPhoxekaocdtc:q:G:cjbfcj:G:cjbaDEg3ydxghcetc;:FFFeGhAcuhEcuahtcu7cFeGh8Ecbh8Karc;qofhQinarc;qofa8KfhXczh8AdndndnahPDbeeeeeeedekcucbaXcwf8PibaX8Pib:e9cb9sEh8AxekcbhoaAh8Aina8Aa8EaQaofRbb9nfh8Aaocefgocz9hmbkkcih5cbhYinczhwdndndna3aYcdtfydbgLPDbeeeeeeedekcucbaXcwf8PibaX8Pib:e9cb9sEhwxekaLcetc;:FFFeGhwcuaLtcu7cFeGhCcbhoinawaCaQaofRbb9nfhwaocefgocz9hmbkkdndnawa8A6mbaLaE9hmeawa8A9hmea3a5cdtfydbcwSmekaYh5awh8AkaYcefgYci9hmbkaaa8Kco4fgoaoRbba5a8Kci4coGtV86bbdndndna3a5cdtfydbgEPDdbbbbbbbebkdncwaE9Tg5TmbcuaEtcu7hwdndnaEceSmbcbh8LaQhXinaXhoa5hYcbhCinaoRbbg8AawcFeGgLa8AaL6EaCaEtVhCaocefhoaYcufgYmbkaKaC86bbaXa5fhXaKcefhKa8La5fg8Lcz6mbxdkkcbh8LaQhXinaXhoa5hYcbhCinaoRbbg8AawcFeGgLa8AaL6EaCcetVhCaocefhoaYcufgYmbkaKaC:T9cFe:d9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:9ca188bbaXa5fhXaKcefhKa8La5fg8Lcz6mbkkcbhoinaKaQaofRbbgC86bbaKaCawcFeG9pfhKaocefgocz9hmbxikkdnaEceSmbinaKcb86bbaKcefhKxbkkinaKcb86bbaKcefhKxbkkaKaX8Pbw83bwaKaX8Pbb83bbaKczfhKka8Kczfg8Ka8J9pgomeaQczfhQagaK9RcK9pmbkkaoTmlaKh3aKTmlkaHcefgHal9hmbkarc;abfaxascufal2falz:wjjjb8Aasamfhma3hoa3mbkcbhwxdkdnagao9RakalfgwcKcaaDEgQawaQ0EgC9pmbcbhwxdkdnawaQ9pmbaocbaCaw9Rgwz:xjjjbawfhokaoarc;adfalz:wjjjbalfhodnaDTmbaoara8Mz:wjjjba8Mfhokaoab9Rhwxekcbhwkarc;qwf8Kjjjjbawk5babaeadaialcdcbyd;i:I:cjbz:bjjjbk9reduaecd4gdaefgicaaica0Ecj;abae9Uc;WFbGcjdaeca0Egicl4cifcd4aifae2adfabaifcufai9U2fcefkmbcbabBd;i:I:cjbk;HPeLu8Jjjjjbc;ae9Rgl8Kjjjjbcbhvdnaeaici9UgocHf6mbabcbyd;m:I:cjbgrc;GeV86bbalc;abfcFecjez:xjjjb8Aal9cu83iUal9cu83i8Wal9cu83iyal9cu83iaal9cu83iKal9cu83izal9cu83iwal9cu83ibabaefc9WfhwabcefgDaofhednaiTmbcmcsarcb9kgqEhkcbhxcbhmcbhPcbhscbhzindnaeaw9nmbcbhvxikazcufhvadaPcdtfgHydbhOaHcwfydbhAaHclfydbhCcbhXdndndninalc;abfavcsGcitfgoydlhQdndndnaoydbgoaO9hmbaQaCSmekdnaoaC9hmbaQaA9hmbaXcefhXxekaoaA9hmeaQaO9hmeaXcdfhXkaXc870mdascufhvaHaXcdtgAcxGgoyd:4:G:cjbcdtfydbhQaHaoyd:0:G:cjbcdtfydbhCaHaoyd:W:G:cjbcdtfydbhOcbhodnindnalavcsGcdtfydbaQ9hmbaohXxdkcuhXavcufhvaocefgocz9hmbkkaxaQaxSgvaXce9iaXak9oVgoGfhxdndndncbcsavEaXaoEgvcs9hmbarce9imbaQaQamaQcefamSgvEgmcefSmecmcsavEhvkaDavaAc;WeGV86bbavcs9hmeaQam9Rgvcetavc8F917hvinaecbcjeavcje6EavcFbGV86bbaecefheavcr4gvmbkaQhmxvkcPhvaDaAcPV86bbaQhmkavTmiavak9omicdhocehXazhAxlkavcufhvaXclfgXc;ab9hmbkkdnaHcecdcbaAaxSEaCaxSEcdtgvyd:W:G:cjbcdtfydbgOTaHavyd:0:G:cjbcdtfydbgCceSGaHavyd:4:G:cjbcdtfydbgQcdSGaxcb9hGaqGgLce9hmbal9cu83iUal9cu83i8Wal9cu83iyal9cu83iaal9cu83iKal9cu83izal9cu83iwal9cu83ibcbhxkcbhXascufgvhodnindnalaocsGcdtfydbaC9hmbaXhAxdkcuhAaocufhoaXcefgXcz9hmbkkcbhodnindnalavcsGcdtfydbaQ9hmbaohXxdkcuhXavcufhvaocefgocz9hmbkkaxaOaxSgKfhHdndnaAcm0mbaAcefhAxekcbcsaCaHSgvEhAaHavfhHkdndnaXcm0mbaXcefhXxekcbcsaQaHSgvEhXaHavfhHkc9:cuaKEhYcbhvaXaAcltVg8AcFeGhodndndninavc;q:G:cjbfRbbaoSmeavcefgvcz9hmbxdkkaLaOax9havcm0VVmbaDavc;WeV86bbxekaDaY86bbaea8A86bbaecefhekdnaKmbaOam9Rgvcetavc8F917hvinaecbcjeavcje6EavcFbGV86bbaecefheavcr4gvmbkaOhmkdnaAcs9hmbaCam9Rgvcetavc8F917hvinaecbcjeavcje6EavcFbGV86bbaecefheavcr4gvmbkaChmkdnaXcs9hmbaQam9Rgvcetavc8F917hvinaecbcjeavcje6EavcFbGV86bbaecefheavcr4gvmbkaQhmkalascdtfaOBdbascefcsGhvdndnaAPzbeeeeeeeeeeeeeebekalavcdtfaCBdbascdfcsGhvkdndnaXPzbeeeeeeeeeeeeeebekalavcdtfaQBdbavcefcsGhvkcihoalc;abfazcitfgXaOBdlaXaCBdbazcefcsGhAcdhXavhsaHhxxekcdhoalascdtfaQBdbcehXascefcsGhsazhAkalc;abfaAcitfgvaCBdlavaQBdbalc;abfazaXfcsGcitfgvaQBdlavaOBdbaDcefhDazaofcsGhzaPcifgPai6mbkkdnaeaw9nmbcbhvxekcbhvinaeavfavc;q:G:cjbfRbb86bbavcefgvcz9hmbkaeab9Ravfhvkalc;aef8KjjjjbavkZeeucbhddninadcefgdc8F0meaeceadt0mbkkadcrfcFeGcr9Uci2cdfabci9U2cHfkmbcbabBd;m:I:cjbk:zderu8Jjjjjbcz9Rhlcbhvdnaeaicvf6mbabcbRb;m:I:cjbc;qeV86bbal9cb83iwabcefhvabaefc98fhodnaiTmbcbhecbhrcbhwindnavao6mbcbskadawcdtfydbgDalcwfaraDae9Rgeaec8F91ge7ae9Rc507grcdtfgqydb9Rgec8E91c9:Gaecdt7arVheinavcbcjeaecje6EaecFbGV86bbavcefhvaecr4gembkaqaDBdbaDheawcefgwai9hmbkkdnavao9nmbcbskavcbBbbavab9RclfhvkavkBeeucbhddninadcefgdc8F0meaeceadt0mbkkabadcwfcFeGcr9U2cvfk:dvli99dui99ludnaeTmbcuadcetcuftcu7:Zhvdndncuaicuftcu7:ZgoJbbbZMgr:lJbbb9p9DTmbar:Ohwxekcjjjj94hwkcbhicbhDinalclfIdbgrJbbbbJbbjZalIdbgq:lar:lMalcwfIdbgk:lMgr:varJbbbb9BEgrNhxaqarNhralcxfIdbhqdndnakJbbbb9GTmbaxhkxekJbbjZar:l:tgkak:maxJbbbb9GEhkJbbjZax:l:tgxax:marJbbbb9GEhrkdndnaqJbbj:;aqJbbj:;9GEgxJbbjZaxJbbjZ9FEavNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohmxekcjjjj94hmkdndnakJbbj:;akJbbj:;9GEgqJbbjZaqJbbjZ9FEaoNJbbbZJbbb:;akJbbbb9GEMgq:lJbbb9p9DTmbaq:OhPxekcjjjj94hPkdndnarJbbj:;arJbbj:;9GEgqJbbjZaqJbbjZ9FEaoNJbbbZJbbb:;arJbbbb9GEMgr:lJbbb9p9DTmbar:Ohsxekcjjjj94hskdndnadcl9hmbabaDfgzas86bbazcifam86bbazcdfaw86bbazcefaP86bbxekabaifgzas87ebazcofam87ebazclfaw87ebazcdfaP87ebkaicwfhiaDclfhDalczfhlaecufgembkkk;hlld99eud99eudnaeTmbdndncuaicuftcu7:ZgvJbbbZMgo:lJbbb9p9DTmbao:Ohixekcjjjj94hikaic;8FiGhrinabcofcicdalclfIdb:lalIdb:l9EgialcwfIdb:lalaicdtfIdb:l9EEgialcxfIdb:lalaicdtfIdb:l9EEgiarV87ebdndnJbbj:;JbbjZalaicdtfIdbJbbbb9DEgoalaicd7cdtfIdbJ;Zl:1ZNNgwJbbj:;awJbbj:;9GEgDJbbjZaDJbbjZ9FEavNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohqxekcjjjj94hqkabcdfaq87ebdndnalaicefciGcdtfIdbJ;Zl:1ZNaoNgwJbbj:;awJbbj:;9GEgDJbbjZaDJbbjZ9FEavNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohqxekcjjjj94hqkabaq87ebdndnaoalaicufciGcdtfIdbJ;Zl:1ZNNgoJbbj:;aoJbbj:;9GEgwJbbjZawJbbjZ9FEavNJbbbZJbbb:;aoJbbbb9GEMgo:lJbbb9p9DTmbao:Ohixekcjjjj94hikabclfai87ebabcwfhbalczfhlaecufgembkkk;uvdDue998Jjjjjbcjd9Rgo8Kjjjjbdndndnadcd4grTmbc:CucbavEhwaohdarhDinadawBdbadclfhdaDcufgDmbkavcd9hmbaeTmbarcdthqcbhkalhxinaohdaxhDarhwinadadydbgmaDydbcL4cFeGc:cufgPamaP9kEBdbaDclfhDadclfhdawcufgwmbkaxaqfhxakcefgkae9hmbxdkkaeTmekarcdthxavce9hhqcbhkindndndnaqmbarTmdc:CuhwalhdarhDinawadydbcL4cFeGc:cufgmawam9kEhwadclfhdaDcufgDmbxdkkdndndndnavPleddbdkarTmlaohdalhDarhwinadcbaDydbcL4cFeGgmc:cufgPaPam0EBdbadclfhdaDclfhDawcufgwmbxikkarTmicbhdarhDindnaladfIdbgsJbbbb9Bmbaoadfas:8cL4cFeGgwc8Aawc8A0Ec:cufBdbkadclfhdaDcufgDmbxdkkarTmdkc:CuhwkcbhdarhminawhDdnavceSmbaoadfydbhDkdndnaladfIdbgscjjj;8iaDai9RcefgPcLt9R::NJbbbZJbbb:;asJbbbb9GEMgs:lJbbb9p9DTmbas:OhDxekcjjjj94hDkabadfaDcFFFiaDcFFFi9iEcFFFrGaPcKtVBdbadclfhdamcufgmmbkkabaxfhbalaxfhlakcefgkae9hmbkkaocjdf8Kjjjjbk:Olveue99iue99iudnaeTmbceaicufthvcuaitcu7:Zhocbhradcl9hhwcbhDindndnalcwfIdbgqJbbbbaqJbbbb9GEgqJbbjZaqJbbjZ9FEaoNJbbbZMgq:lJbbb9p9DTmbaq:Ohixekcjjjj94hikdndnalIdbgqJbbbbaqJbbbb9GEgqJbbjZaqJbbjZ9FEaoNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkadai9Rcd9TgkaifhidndnalclfIdbgqJbbbbaqJbbbb9GEgqJbbjZaqJbbjZ9FEaoNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkadai9Rcd9ThddndnalcxfIdbgqJbbbbaqJbbbb9GEgqJbbjZaqJbbjZ9FEaoNJbbbZMgq:lJbbb9p9DTmbaq:Ohxxekcjjjj94hxkadaifhiaxce91avVhxdndnawmbabaDfgmai86bbamcifax86bbamcdfad86bbamcefak86bbxekabarfgmai87ebamcofax87ebamclfad87ebamcdfak87ebkarcwfhraDclfhDalczfhlaecufgembkkk;mqdQui998Jjjjjbc:qd9Rgv8Kjjjjbavc:Sefcbc;Kbz:xjjjb8AdnadTmbaiTmbdndnabaeSmbaehoxekavcuadcdtgradcFFFFi0Ecbyd;q:I:cjbHjjjjbbgoBd:SeavceBd:mdaoaearz:wjjjb8AkavcbBd:Oeav9cb83i:Geavc:Gefaoadaiavc:Sefz:pjjjbavyd:Gehwadci9UgDcbyd;q:I:cjbHjjjjbbheavc:Sefavyd:mdgqcdtfaeBdbavaqcefgrBd:mdaecbaDz:xjjjbhkavc:SefarcdtfcuaicdtaicFFFFi0Ecbyd;q:I:cjbHjjjjbbgxBdbavaqcdfgmBd:mdalc;ebfhPawheaxhrinaralIdbaPaeydbgscwascw6EcdtfIdbMUdbaeclfhearclfhraicufgimbkavc:SefamcdtfcuaDcdtadcFFFF970Ecbyd;q:I:cjbHjjjjbbgmBdbdnadci6mbaoheamhraDhiinaraxaeydbcdtfIdbaxaeclfydbcdtfIdbMaxaecwfydbcdtfIdbMUdbaecxfhearclfhraicufgimbkkaqcifhzalc;ebfhHavc;qbfhOavheavyd:KehAavyd:OehCcbhscbhrcbhXcehQinaehLaoarcx2fgKydbhPaKclfydbhdabaXcx2fgecwfaKcwfydbgYBdbaeclfadBdbaeaPBdbakarfce86bbaOaYBdwaOadBdlaOaPBdbamarcdtfcbBdbcih8AdnasTmbaLhiinaOa8AcdtfaiydbgeBdba8AaeaY9haeaP9haead9hGGfh8AaiclfhiascufgsmbkkaXcefhXcbhsinaCaAaKascdtfydbcdtgifydbcdtfgYheawaifgdydbgPhidnaPTmbdninaeydbarSmeaeclfheaicufgiTmdxbkkaeaYaPcdtfc98fydbBdbadadydbcufBdbkascefgsci9hmbkdndndna8ATmbcuhrJbbbbhEcbhdavyd:KehYavyd:OehKindnawaOadcdtfydbcdtgsfydbgeTmbaxasfgiIdbh3aialcuadadcs0EcdtfclfIdbaHaecwaecw6EcdtfIdbMg5Udba5a3:th5aecdthiaKaYasfydbcdtfheinamaeydbgscdtfgPa5aPIdbMg3Udba3aEaEa39DgPEhEasaraPEhraeclfheaic98fgimbkkadcefgda8A9hmbkarcu9hmekaQaD9pmeindnakaQfRbbmbaQhrxdkaDaQcefgQ9hmbxdkka8Acza8Acz6EhsaOheaLhOarcu9hmekkazTmbaqcdtavc:Seffcwfheinaeydbcbyd;u:I:cjbH:bjjjbbaec98fheazcufgzmbkkavc:qdf8Kjjjjbk:0leoucuaicdtgvaicFFFFi0Egocbyd;q:I:cjbHjjjjbbhralalyd9GgwcdtfarBdbalawcefBd9GabarBdbaocbyd;q:I:cjbHjjjjbbhralalyd9GgocdtfarBdbalaocefBd9GabarBdlcuadcdtadcFFFFi0Ecbyd;q:I:cjbHjjjjbbhralalyd9GgocdtfarBdbalaocefBd9GabarBdwabydbcbavz:xjjjb8AabydbhraehladhvinaralydbcdtfgoaoydbcefBdbalclfhlavcufgvmbkcbhvabydlglhoarhwaihDinaoavBdbaoclfhoawydbavfhvawclfhwaDcufgDmbkadci9Uhqdnadcd9nmbabydwhocbhvinaecwfydbhwaeclfydbhDalaeydbcdtfgbabydbgbcefBdbaoabcdtfavBdbalaDcdtfgDaDydbgDcefBdbaoaDcdtfavBdbalawcdtfgwawydbgwcefBdbaoawcdtfavBdbaecxfheaqavcefgv9hmbkkinalalydbarydb9RBdbarclfhralclfhlaicufgimbkkQbabaeadaic;G:G:cjbz:ojjjbkQbabaeadaic;i:H:cjbz:ojjjbk9DeeuabcFeaicdtz:xjjjbhlcbhbdnadTmbindnalaeydbcdtfgiydbcu9hmbaiabBdbabcefhbkaeclfheadcufgdmbkkabk:3vioud9:du8Jjjjjbc;Wa9Rgl8Kjjjjbcbhvalcxfcbc;Kbz:xjjjb8AalcuadcitgoadcFFFFe0Ecbyd;q:I:cjbHjjjjbbgrBdxalceBd2araeadaicezNjjjbalcuaoadcjjjjoGEcbyd;q:I:cjbHjjjjbbgwBdzadcdthednadTmbabhiinaiavBdbaiclfhiadavcefgv9hmbkkawaefhDalabBdwalawBdl9cbhqindnadTmbaq9cq9:hkarhvaDhiadheinaiav8Pibak1:NcFrG87ebavcwfhvaicdfhiaecufgembkkalclfaq:NceGcdtfydbhxalclfaq9ce98gq:NceGcdtfydbhmalc;Wbfcbcjaz:xjjjb8AaDhvadhidnadTmbinalc;Wbfav8VebcdtfgeaeydbcefBdbavcdfhvaicufgimbkkcbhvcbhiinalc;WbfavfgeydbhoaeaiBdbaoaifhiavclfgvcja9hmbkadhvdndnadTmbinalc;WbfaDamydbgicetf8VebcdtfgeaeydbgecefBdbaxaecdtfaiBdbamclfhmavcufgvmbkaq9cv9smdcbhvinabawydbcdtfavBdbawclfhwadavcefgv9hmbxdkkaq9cv9smekkcwhvcbhiinalcxfavfc98fydbcbyd;u:I:cjbH:bjjjbbaiceGheclhvcehiaeTmbkalc;Waf8Kjjjjbk:Awliuo99iud9:cbhv8Jjjjjbca9Rgocbyd:4:I:cjbBdKaocb8Pd:W:I:cjb83izaocbyd;e:I:cjbBdwaocb8Pd:8:I:cjb83ibaicd4hrdndnadmbJFFuFhwJFFuuhDJFFuuhqJFFuFhkJFFuuhxJFFuFhmxekarcdthPaehsincbhiinaoczfaifgzasaifIdbgwazIdbgDaDaw9EEUdbaoaifgzawazIdbgDaDaw9DEUdbaiclfgicx9hmbkasaPfhsavcefgvad9hmbkaoIdKhDaoIdwhwaoIdChqaoIdlhkaoIdzhxaoIdbhmkdnadTmbJbbbbJbFu9hJbbbbamax:tgmamJbbbb9DEgmakaq:tgkakam9DEgkawaD:tgwawak9DEgw:vawJbbbb9BEhwdnalmbarcdthoindndnaeclfIdbaq:tawNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikai:S9cC:ghHdndnaeIdbax:tawNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikaHai:S:ehHdndnaecwfIdbaD:tawNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabaHai:T9cy:g:e83ibaeaofheabcwfhbadcufgdmbxdkkarcdthoindndnaeIdbax:tawNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikai:SgH9ca:gaH9cz:g9cjjj;4s:d:eaH9cFe:d:e9cF:bj;4:pj;ar:d9c:bd9:9c:p;G:d;4j:E;ar:d9cH9:9c;d;H:W:y:m:g;d;Hb:d9cv9:9c;j:KM;j:KM;j:Kd:dhOdndnaeclfIdbaq:tawNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikai:SgH9ca:gaH9cz:g9cjjj;4s:d:eaH9cFe:d:e9cF:bj;4:pj;ar:d9c:bd9:9c:p;G:d;4j:E;ar:d9cH9:9c;d;H:W:y:m:g;d;Hb:d9cq9:9cM;j:KM;j:KM;jl:daO:ehOdndnaecwfIdbaD:tawNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabaOai:SgH9ca:gaH9cz:g9cjjj;4s:d:eaH9cFe:d:e9cF:bj;4:pj;ar:d9c:bd9:9c:p;G:d;4j:E;ar:d9cH9:9c;d;H:W:y:m:g;d;Hb:d9cC9:9c:KM;j:KM;j:KMD:d:e83ibaeaofheabcwfhbadcufgdmbkkk9teiucbcbyd;y:I:cjbgeabcifc98GfgbBd;y:I:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabk9teiucbcbyd;y:I:cjbgeabcrfc94GfgbBd;y:I:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikTeeucbabcbyd;y:I:cjbge9Rcifc98GaefgbBd;y:I:cjbdnabZbcztge9nmbabae9RcFFifcz4nb8Akkk;Sddbcj:Gdk;idbbbbdbbblbbbwbbbbbbbebbbdbbblbbbwbbbbbbbbbbbbbbbbbbbebbbdbbbbbbbebbbbbbbbbbbbbbbb4:h9w9N94:P:gW:j9O:ye9Pbbbbbb:l29hZ;69:9kZ;N;76Z;rg97Z;z;o9xZ8J;B85Z;:;u9yZ;b;k9HZ:2;Z9DZ9e:l9mZ59A8KZ:r;T3Z:A:zYZ79OHZ;j4::8::Y:D9V8:bbbb9s:49:Z8R:hBZ9M9M;M8:L;z;o8:;8:PG89q;x:J878R:hQ8::M:B;e87bbbbbbjZbbjZbbjZ:E;V;N8::Y:DsZ9i;H;68:xd;R8:;h0838:;W:NoZbbbb:WV9O8:uf888:9i;H;68:9c9G;L89;n;m9m89;D8Ko8:bbbbf:8tZ9m836ZS:2AZL;zPZZ818EZ9e:lxZ;U98F8:819E;68:FFuuFFuuFFuuFFuFFFuFFFuFbc;i:IdkCebbbebbbebbbdbbb9G:rbb";
      var wasmpack = new Uint8Array([
        32,
        0,
        65,
        2,
        1,
        106,
        34,
        33,
        3,
        128,
        11,
        4,
        13,
        64,
        6,
        253,
        10,
        7,
        15,
        116,
        127,
        5,
        8,
        12,
        40,
        16,
        19,
        54,
        20,
        9,
        27,
        255,
        113,
        17,
        42,
        67,
        24,
        23,
        146,
        148,
        18,
        14,
        22,
        45,
        70,
        69,
        56,
        114,
        101,
        21,
        25,
        63,
        75,
        136,
        108,
        28,
        118,
        29,
        73,
        115
      ]);
      if (typeof WebAssembly !== "object") {
        return {
          supported: false
        };
      }
      var instance;
      var ready = WebAssembly.instantiate(unpack(wasm), {}).then(function(result) {
        instance = result.instance;
        instance.exports.__wasm_call_ctors();
        instance.exports.meshopt_encodeVertexVersion(1);
        instance.exports.meshopt_encodeIndexVersion(1);
      });
      function unpack(data) {
        var result = new Uint8Array(data.length);
        for (var i = 0; i < data.length; ++i) {
          var ch = data.charCodeAt(i);
          result[i] = ch > 96 ? ch - 97 : ch > 64 ? ch - 39 : ch + 4;
        }
        var write = 0;
        for (var i = 0; i < data.length; ++i) {
          result[write++] = result[i] < 60 ? wasmpack[result[i]] : (result[i] - 60) * 64 + result[++i];
        }
        return result.buffer.slice(0, write);
      }
      function assert(cond) {
        if (!cond) {
          throw new Error("Assertion failed");
        }
      }
      function bytes(view) {
        return new Uint8Array(view.buffer, view.byteOffset, view.byteLength);
      }
      function reorder(fun, indices, vertices, optf) {
        var sbrk = instance.exports.sbrk;
        var ip = sbrk(indices.length * 4);
        var rp = sbrk(vertices * 4);
        var heap = new Uint8Array(instance.exports.memory.buffer);
        var indices8 = bytes(indices);
        heap.set(indices8, ip);
        if (optf) {
          optf(ip, ip, indices.length, vertices);
        }
        var unique = fun(rp, ip, indices.length, vertices);
        heap = new Uint8Array(instance.exports.memory.buffer);
        var remap = new Uint32Array(vertices);
        new Uint8Array(remap.buffer).set(heap.subarray(rp, rp + vertices * 4));
        indices8.set(heap.subarray(ip, ip + indices.length * 4));
        sbrk(ip - sbrk(0));
        for (var i = 0; i < indices.length; ++i) indices[i] = remap[indices[i]];
        return [remap, unique];
      }
      function spatialsort(fun, positions, count, stride) {
        var sbrk = instance.exports.sbrk;
        var ip = sbrk(count * 4);
        var sp = sbrk(count * stride);
        var heap = new Uint8Array(instance.exports.memory.buffer);
        heap.set(bytes(positions), sp);
        fun(ip, sp, count, stride);
        heap = new Uint8Array(instance.exports.memory.buffer);
        var remap = new Uint32Array(count);
        new Uint8Array(remap.buffer).set(heap.subarray(ip, ip + count * 4));
        sbrk(ip - sbrk(0));
        return remap;
      }
      function encode(fun, bound, source, count, size, level, version) {
        var sbrk = instance.exports.sbrk;
        var tp = sbrk(bound);
        var sp = sbrk(count * size);
        var heap = new Uint8Array(instance.exports.memory.buffer);
        heap.set(bytes(source), sp);
        var res = fun(tp, bound, sp, count, size, level, version);
        var target = new Uint8Array(res);
        target.set(heap.subarray(tp, tp + res));
        sbrk(tp - sbrk(0));
        return target;
      }
      function maxindex(source) {
        var result = 0;
        for (var i = 0; i < source.length; ++i) {
          var index = source[i];
          result = result < index ? index : result;
        }
        return result;
      }
      function index32(source, size) {
        assert(size == 2 || size == 4);
        if (size == 4) {
          return new Uint32Array(source.buffer, source.byteOffset, source.byteLength / 4);
        } else {
          var view = new Uint16Array(source.buffer, source.byteOffset, source.byteLength / 2);
          return new Uint32Array(view);
        }
      }
      function filter(fun, source, count, stride, bits, insize, mode) {
        var sbrk = instance.exports.sbrk;
        var tp = sbrk(count * stride);
        var sp = sbrk(count * insize);
        var heap = new Uint8Array(instance.exports.memory.buffer);
        heap.set(bytes(source), sp);
        fun(tp, count, stride, bits, sp, mode);
        var target = new Uint8Array(count * stride);
        target.set(heap.subarray(tp, tp + count * stride));
        sbrk(tp - sbrk(0));
        return target;
      }
      return {
        ready,
        supported: true,
        reorderMesh: function(indices, triangles, optsize) {
          assert(indices instanceof Uint32Array || indices instanceof Int32Array);
          assert(!triangles || indices.length % 3 == 0);
          var optf = triangles ? optsize ? instance.exports.meshopt_optimizeVertexCacheStrip : instance.exports.meshopt_optimizeVertexCache : void 0;
          return reorder(instance.exports.meshopt_optimizeVertexFetchRemap, indices, maxindex(indices) + 1, optf);
        },
        reorderPoints: function(positions, positions_stride) {
          assert(positions instanceof Float32Array);
          assert(positions.length % positions_stride == 0);
          assert(positions_stride >= 3);
          return spatialsort(instance.exports.meshopt_spatialSortRemap, positions, positions.length / positions_stride, positions_stride * 4);
        },
        encodeVertexBuffer: function(source, count, size) {
          assert(size > 0 && size <= 256);
          assert(size % 4 == 0);
          var bound = instance.exports.meshopt_encodeVertexBufferBound(count, size);
          return encode(instance.exports.meshopt_encodeVertexBuffer, bound, source, count, size);
        },
        encodeVertexBufferLevel: function(source, count, size, level, version) {
          assert(size > 0 && size <= 256);
          assert(size % 4 == 0);
          assert(level >= 0 && level <= 3);
          assert(version === void 0 || version == 0 || version == 1);
          var bound = instance.exports.meshopt_encodeVertexBufferBound(count, size);
          return encode(instance.exports.meshopt_encodeVertexBufferLevel, bound, source, count, size, level, version === void 0 ? -1 : version);
        },
        encodeIndexBuffer: function(source, count, size) {
          assert(size == 2 || size == 4);
          assert(count % 3 == 0);
          var indices = index32(source, size);
          var bound = instance.exports.meshopt_encodeIndexBufferBound(count, maxindex(indices) + 1);
          return encode(instance.exports.meshopt_encodeIndexBuffer, bound, indices, count, 4);
        },
        encodeIndexSequence: function(source, count, size) {
          assert(size == 2 || size == 4);
          var indices = index32(source, size);
          var bound = instance.exports.meshopt_encodeIndexSequenceBound(count, maxindex(indices) + 1);
          return encode(instance.exports.meshopt_encodeIndexSequence, bound, indices, count, 4);
        },
        encodeGltfBuffer: function(source, count, size, mode, version) {
          var table = {
            ATTRIBUTES: this.encodeVertexBufferLevel,
            TRIANGLES: this.encodeIndexBuffer,
            INDICES: this.encodeIndexSequence
          };
          assert(table[mode]);
          return table[mode](
            source,
            count,
            size,
            /* level= */
            2,
            version === void 0 ? 0 : version
          );
        },
        encodeFilterOct: function(source, count, stride, bits) {
          assert(stride == 4 || stride == 8);
          assert(bits >= 2 && bits <= 16);
          return filter(instance.exports.meshopt_encodeFilterOct, source, count, stride, bits, 16);
        },
        encodeFilterQuat: function(source, count, stride, bits) {
          assert(stride == 8);
          assert(bits >= 4 && bits <= 16);
          return filter(instance.exports.meshopt_encodeFilterQuat, source, count, stride, bits, 16);
        },
        encodeFilterExp: function(source, count, stride, bits, mode) {
          assert(stride > 0 && stride % 4 == 0);
          assert(bits >= 1 && bits <= 24);
          var table = {
            Separate: 0,
            SharedVector: 1,
            SharedComponent: 2,
            Clamped: 3
          };
          assert(!mode || mode in table);
          return filter(instance.exports.meshopt_encodeFilterExp, source, count, stride, bits, stride, mode ? table[mode] : 1);
        },
        encodeFilterColor: function(source, count, stride, bits) {
          assert(stride == 4 || stride == 8);
          assert(bits >= 2 && bits <= 16);
          return filter(instance.exports.meshopt_encodeFilterColor, source, count, stride, bits, 16);
        }
      };
    })();
  }
});

// node_modules/meshoptimizer/meshopt_decoder.mjs
var MeshoptDecoder;
var init_meshopt_decoder = __esm({
  "node_modules/meshoptimizer/meshopt_decoder.mjs"() {
    MeshoptDecoder = (function() {
      var wasm_base = "b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuixkbeeeddddillviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WboY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbrl79IV9Rbwq;X8:kdbk:kYi5ud9:du8Jjjjjbcjq9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaicefhxcj;abad9Uc;WFbGcjdadca0EhmaialfgPar9Rgoadfhsavaoadz:jjjjbgzceVhHcbhOdndninaeaO9nmeaPax9RaD6mdamaeaO9RaOamfgoae6EgAcsfglc9WGhCaAcethXaxaDfhiaOaeaoaeao6E9RhQalcl4cifcd4hLazcjdfaAfhKcbhYabaOad2fg8AhEaHh3incbh5dnawTmbaxaYcd4fRbbh5kcbh8Eazcjdfhqinaih8Fdndndndna5a8Ecet4ciGgoc9:fPdebdkaPa8F9RaA6mrazcjdfa8EaA2fa8FaAz:jjjjb8Aa8FaAfhixdkazcjdfa8EaA2fcbaAz:kjjjb8Aa8FhixekaPa8F9RaL6mva8FaLfhidnaCTmbaPai9RcK6mbaocdtc:q:G:cjbfcj:G:cjbawEhaczhrcbhlinargoc9Wfghaqfhrdndndndndndnaaa8Fahco4fRbbalcoG4ciGcdtfydbPDbedvivvvlvkar9cb83bwar9cb83bbxlkarcbaiRbdai8Xbb9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbaqaofgrcGfcbaicdfa8J9c8N1:NfghRbbag9cjjjjjw:dg8J9qE86bbarcVfcbaha8J9c8M1:NfghRbbag9cjjjjjl:dg8J9qE86bbarc7fcbaha8J9c8L1:NfghRbbag9cjjjjjd:dg8J9qE86bbarctfcbaha8J9c8K1:NfghRbbag9cjjjjje:dg8J9qE86bbarc91fcbaha8J9c8J1:NfghRbbag9cjjjj;ab:dg8J9qE86bbarc4fcbaha8J9cg1:NfghRbbag9cjjjja:dg8J9qE86bbarc93fcbaha8J9ch1:NfghRbbag9cjjjjz:dgg9qE86bbarc94fcbahag9ca1:NfghRbbai8Xbe9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbarc95fcbaha8J9c8N1:NfgiRbbag9cjjjjjw:dg8J9qE86bbarc96fcbaia8J9c8M1:NfgiRbbag9cjjjjjl:dg8J9qE86bbarc97fcbaia8J9c8L1:NfgiRbbag9cjjjjjd:dg8J9qE86bbarc98fcbaia8J9c8K1:NfgiRbbag9cjjjjje:dg8J9qE86bbarc99fcbaia8J9c8J1:NfgiRbbag9cjjjj;ab:dg8J9qE86bbarc9:fcbaia8J9cg1:NfgiRbbag9cjjjja:dg8J9qE86bbarcufcbaia8J9ch1:NfgiRbbag9cjjjjz:dgg9qE86bbaiag9ca1:NfhixikaraiRblaiRbbghco4g8Ka8KciSg8KE86bbaqaofgrcGfaiclfa8Kfg8KRbbahcl4ciGg8La8LciSg8LE86bbarcVfa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc7fa8Ka8Lfg8KRbbahciGghahciSghE86bbarctfa8Kahfg8KRbbaiRbeghco4g8La8LciSg8LE86bbarc91fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc4fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc93fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc94fa8Kahfg8KRbbaiRbdghco4g8La8LciSg8LE86bbarc95fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc96fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc97fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc98fa8KahfghRbbaiRbigico4g8Ka8KciSg8KE86bbarc99faha8KfghRbbaicl4ciGg8Ka8KciSg8KE86bbarc9:faha8KfghRbbaicd4ciGg8Ka8KciSg8KE86bbarcufaha8KfgrRbbaiciGgiaiciSgiE86bbaraifhixdkaraiRbwaiRbbghcl4g8Ka8KcsSg8KE86bbaqaofgrcGfaicwfa8Kfg8KRbbahcsGghahcsSghE86bbarcVfa8KahfghRbbaiRbeg8Kcl4g8La8LcsSg8LE86bbarc7faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarctfaha8KfghRbbaiRbdg8Kcl4g8La8LcsSg8LE86bbarc91faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc4faha8KfghRbbaiRbig8Kcl4g8La8LcsSg8LE86bbarc93faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc94faha8KfghRbbaiRblg8Kcl4g8La8LcsSg8LE86bbarc95faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc96faha8KfghRbbaiRbvg8Kcl4g8La8LcsSg8LE86bbarc97faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc98faha8KfghRbbaiRbog8Kcl4g8La8LcsSg8LE86bbarc99faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc9:faha8KfghRbbaiRbrgicl4g8Ka8KcsSg8KE86bbarcufaha8KfgrRbbaicsGgiaicsSgiE86bbaraifhixekarai8Pbw83bwarai8Pbb83bbaiczfhikdnaoaC9pmbalcdfhlaoczfhraPai9RcL0mekkaoaC6moaimexokaCmva8FTmvkaqaAfhqa8Ecefg8Ecl9hmbkdndndndnawTmbasaYcd4fRbbgociGPlbedrbkaATmdazaYfh8Fazcjdfhhcbh8EaEhaina8FRbbhraahocbhlinaoahalfRbbgqce4cbaqceG9R7arfgr86bbaoadfhoaAalcefgl9hmbkaacefhaa8Fcefh8FahaAfhha8Ecefg8Ecl9hmbxikkaATmeazaYfhaazcjdfhhcbhoceh8EaKh8FinaEaofhlaa8Vbbhrcbhoinala8FaofRbbcwtahaofRbbgqVc;:FiGce4cbaqceG9R7arfgr87bbaladfhlaQaocefgofmbka8FaXfh8FcdhoaacdfhaahaXfhha8EceGhlcbh8EalmbxdkkaATmbaocl4h8EazaYfRbbhqcwhoa3hlinalRbbaotaqVhqalcefhlaocwfgoca9hmbkcbhhaEh8FaKhainazcjdfahfRbbhrcwhoaahlinalRbbaotarVhralaAfhlaocwfgoca9hmbkara8E94aq7hqcbhoa8Fhlinalaqao486bbalcefhlaocwfgoca9hmbka8Fadfh8FaacefhaahcefghaA9hmbkkaEclfhEa3clfh3aYclfgYad6mbkaza8AaAcufad2fadz:jjjjb8AaAaOfhOaihxaimbkc9:hoxdkcbc99aPax9RakSEhoxekc9:hokavcjqf8Kjjjjbaok:bsesu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecjez:kjjjb8Aav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhDaicefgiarfhqdndnaeci9pmbaqhexekcmcsawceSEhkcbhxcbhmaqhecbhlcbhoindndnaiRbbgrc;Ve0mbavc;abfaoarcu7gPcl4fcsGcitfgwydlhsawydbhzdndnarcsGgwak9pmbavalaPfcsGcdtfydbaxawEhraxawTgHfhxxekdnaeaD9nmbc9:hoxokdndnawcsSmbcehHamawcetfcWfhrxekaecefhrae8SbbgwcFeGhPdndnawcu9mmbarhexekaecvfheaPcFbGhPcrhwdninar8SbbgHcFbGawtaPVhPaHcu9kmearcefhrawcrfgwc8J9hmbxdkkarcefhekcehHaPce4cbaPceG9R7amfhrkarhmkavc;abfaocitfgwarBdbawasBdlavalcdtfarBdbavc;abfaocefcsGcitfgwazBdbawarBdlaocdfhoaHalfhldnadcd9hmbabar87elabas87edabaz87ebabcofhbxdkabarBdwabasBdlabazBdbabcxfhbxekdnarcpe0mbavalaDarcsGfRbbgwcl4gP9RcsGcdtfydbaxcefgsaPEhravalaw9RcsGcdtfydbasaPTgzfgsawcsGgPEhwaPThPdndnadcd9hmbabaw87elabar87edabax87ebcohHxekabawBdwabarBdlabaxBdbcxhHkavalcdtfaxBdbavc;abfaocitfgOarBdbaOaxBdlavalcefglcsGcdtfarBdbavc;abfaocefcsGcitfgOawBdbaOarBdlavalazfglcsGcdtfawBdbavc;abfaocdfcsGcitfgraxBdbarawBdlaocifhoabaHfhbalaPfhlasaPfhxxekdnaeaD9nmbc9:hoxlkaxcbaeRbbgwEgHarc;:eSgrfhsawcsGhOdndnawcl4gAmbascefhzxekashzavalaA9RcsGcdtfydbhskdndnaOmbazcefhxxekazhxavalaw9RcsGcdtfydbhzkdndnarTmbaecefhrxekaecdfhrae8SbegPcFeGhwdnaPcu9kmbaecofhHawcFbGhwcrhedninar8SbbgPcFbGaetawVhwaPcu9kmearcefhraecrfgec8J9hmbkaHhrxekarcefhrkawce4cbawceG9R7amfgmhHkdndnaAcsSmbarhwxekarcefhwar8SbbgecFeGhPdnaecu9kmbarcvfhsaPcFbGhPcrhedninaw8SbbgrcFbGaetaPVhParcu9kmeawcefhwaecrfgec8J9hmbkashwxekawcefhwkaPce4cbaPceG9R7amfgmhskdndnaOcsSmbawhexekawcefheaw8SbbgrcFeGhPdnarcu9kmbawcvfhzaPcFbGhPcrhrdninae8SbbgwcFbGartaPVhPawcu9kmeaecefhearcrfgrc8J9hmbkazhexekaecefhekaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabaz87elabas87edabaH87ebcohrxekabazBdwabasBdlabaHBdbcxhrkavc;abfaocitfgwasBdbawaHBdlavalcdtfaHBdbavc;abfaocefcsGcitfgwazBdbawasBdlavalcefglcsGcdtfasBdbavc;abfaocdfcsGcitfgwaHBdbawazBdlavalaATaAcsSVfglcsGcdtfazBdbalaOTaOcsSVfhlaocifhoabarfhbkaocsGhoalcsGhlaicefgiaq6mbkkcbc99aeaDSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk:4ioiue99dud99dud99dnaeTmbcbhiabhlindndnal8Uebgv:YgoJ:ji:1Salcof8UebgrciVgw:Y:vgDNJbbbZJbbb:;avcu9kEMgq:lJbbb9p9DTmbaq:Ohkxekcjjjj94hkkalclf8Uebhvalcdf8UebhxalarcefciGcetfak87ebdndnax:YgqaDNJbbbZJbbb:;axcu9kEMgm:lJbbb9p9DTmbam:Ohxxekcjjjj94hxkabaiarciGgkfcd7cetfax87ebdndnav:YgmaDNJbbbZJbbb:;avcu9kEMgP:lJbbb9p9DTmbaP:Ohvxekcjjjj94hvkalarcufciGcetfav87ebdndnawaw2:ZgPaPMaoaoN:taqaqN:tamamN:tgoJbbbbaoJbbbb9GE:raDNJbbbZMgD:lJbbb9p9DTmbaD:Ohrxekcjjjj94hrkalakcetfar87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2gdTmbinababydbgecwtcw91:Yaece91cjjj98Gcjjj;8if::NUdbabclfhbadcufgdmbkkk:Tvirud99eudndnadcl9hmbaeTmeindndnabRbbgiabcefgl8Sbbgvabcdfgo8Sbbgrf9R:YJbbuJabcifgwRbbgdce4adVgDcd4aDVgDcl4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax86bbdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao86bbdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai86bbdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad86bbabclfhbaecufgembxdkkaeTmbindndnab8Vebgiabcdfgl8Uebgvabclfgo8Uebgrf9R:YJbFu9habcofgw8Vebgdce4adVgDcd4aDVgDcl4aDVgDcw4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax87ebdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao87ebdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai87ebdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad87ebabcwfhbaecufgembkkk9teiucbcbyd:K:G:cjbgeabcifc98GfgbBd:K:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkk83dbcj:Gdk8Kbbbbdbbblbbbwbbbbbbbebbbdbbblbbbwbbbbc:K:Gdkl8W:qbb";
      var wasm_simd = "b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuixkbbebeeddddilve9Weeeviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WbwY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbDl79IV9Rbqq:I9Dklbzik94evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaeai86b:q:W:cjbaecitab8Piw83i:q:G:cjbaecefgecjd9hmbkk:SBlEud97dur978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaialfgxar9RhodnadTgmmbavaoad;8qbbkaicefhPcj;abad9Uc;WFbGcjdadca0EhsdndndnadTmbaoadfhzcbhHinaeaH9nmdaxaP9RaD6miabaHad2fgOavcjdfasaeaH9RaHasfae6EgAaAcsfgoc9WGgCSEhXaPaDfhQaocl4cifcd4hLavcj;cbfaCcetfhKavcj;cbfaCci2fhYavcj;cbfaCfh8AcbhEaoc;ab6h3incbh5dnawTmbaPaEcd4fRbbh5kcbh8Eavcj;cbfh8Findndndndna5a8Ecet4ciGgoc9:fPdebdkaxaQ9RaC6mwdnaCTmbavcj;cbfa8EaC2faQaC;8qbbkaQaAfhQxdkaCTmeavcj;cbfa8EaC2fcbaC;8kbxekaxaQ9RaL6moaoclVcbawEhraQaLfhocbhidna3mbaxao9Rc;Gb6mbcbhlina8FalfhidndndndndndnaQalco4fRbbgqciGarfPDbedibledibkaipxbbbbbbbbbbbbbbbbpklbxlkaiaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiaopbbbpklbaoczfhoxekaiaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcd4ciGarfPDbedibledibkaiczfpxbbbbbbbbbbbbbbbbpklbxlkaiczfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiczfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiczfaopbbbpklbaoczfhoxekaiczfaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcl4ciGarfPDbedibledibkaicafpxbbbbbbbbbbbbbbbbpklbxlkaicafaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaicafaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaicafaopbbbpklbaoczfhoxekaicafaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqco4arfPDbedibledibkaic8Wfpxbbbbbbbbbbbbbbbbpklbxlkaic8Wfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaoclffaqRb:q:W:cjbfhoxikaic8Wfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaocwffaqRb:q:W:cjbfhoxdkaic8Wfaopbbbpklbaoczfhoxekaic8WfaopbbdaoRbbgicitpbi:q:G:cjbaiRb:q:W:cjbgipsaoRbegqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbaiaocdffaqRb:q:W:cjbfhokalc;abfhialcjefaC0meaihlaxao9Rc;Fb0mbkkdnaiaC9pmbaici4hlinaxao9RcK6mwa8FaifhqdndndndndndnaQaico4fRbbalcoG4ciGarfPDbedibledibkaqpxbbbbbbbbbbbbbbbbpkbbxlkaqaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaoclffa8JRb:q:W:cjbfhoxikaqaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaocwffa8JRb:q:W:cjbfhoxdkaqaopbbbpkbbaoczfhoxekaqaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpkbbagaocdffa8JRb:q:W:cjbfhokalcdfhlaiczfgiaC6mbkkaohQaoTmoka8FaCfh8Fa8Ecefg8Ecl9hmbkdndndndnawTmbazaEcd4fRbbglciGPlbedwbkaCTmdaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep9Taapxeeeeeeeeeeeeeeeeghp9op9Hp9rgaa8Kp9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ughp9Abbbaladfglahaaaapmlvorlvorlvorlvorp9Ughp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp9Ughp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9AbbbaladfhlaoczfgoaC6mbxikkaCTmeaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep:neaapxebebebebebebebebghp9op:bep9rgaa8Kp:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeghp9Abbbaladfglahaaaapmlvorlvorlvorlvorp:oeghp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp:oeghp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9AbbbaladfhlaoczfgoaC6mbxdkkaCTmbaXaEfhrcbhocbalcl4gl9Rc8FGhiavaEfpbdbhhinaravcj;cbfaofpblbg8Ka8Aaofpblbg8LpmbzeHdOiAlCvXoQrLg8MaKaofpblbg8NaYaofpblbgypmbzeHdOiAlCvXoQrLg8PpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgaahp9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ma8PpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwKDYq8AkEx3m5P8Es8Fg8Ka8NaypmwKDYq8AkEx3m5P8Es8Fg8LpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9AbbbaradfhraoczfgoaC6mbkkaEclfgEad6mbkdnaXavcjdf9hmbaAad2goTmbaOavcjdfao;8qbbkdnammbavaXaAcufad2fad;8qbbkaAaHfhHc9:hoaQhPaQmbxlkkaeTmbaDalfhrcbhocuhlinaralaD9RglfaD6mdasaeao9Raoasfae6Eaofgoae6mbkaial9RhPkcbc99axaP9RakSEhoxekc9:hokavcj;kbf8Kjjjjbaokwbz:bjjjbkpPesu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecje;8kbav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhDaicefgiarfhqdndnaeci9pmbaqhexekcmcsawceSEhkcbhxcbhmaqhecbhlcbhoindndnaiRbbgrc;Ve0mbavc;abfaoarcu7gPcl4fcsGcitfgwydlhsawydbhzdndnarcsGgwak9pmbavalaPfcsGcdtfydbaxawEhraxawTgHfhxxekdnaeaD9nmbc9:hoxokdndnawcsSmbcehHamawcetfcWfhrxekaecefhrae8SbbgwcFeGhPdndnawcu9mmbarhexekaecvfheaPcFbGhPcrhwdninar8SbbgHcFbGawtaPVhPaHcu9kmearcefhrawcrfgwc8J9hmbxdkkarcefhekcehHaPce4cbaPceG9R7amfhrkarhmkavc;abfaocitfgwarBdbawasBdlavalcdtfarBdbavc;abfaocefcsGcitfgwazBdbawarBdlaocdfhoaHalfhldnadcd9hmbabar87elabas87edabaz87ebabcofhbxdkabarBdwabasBdlabazBdbabcxfhbxekdnarcpe0mbavalaDarcsGfRbbgwcl4gP9RcsGcdtfydbaxcefgsaPEhravalaw9RcsGcdtfydbasaPTgzfgsawcsGgPEhwaPThPdndnadcd9hmbabaw87elabar87edabax87ebcohHxekabawBdwabarBdlabaxBdbcxhHkavalcdtfaxBdbavc;abfaocitfgOarBdbaOaxBdlavalcefglcsGcdtfarBdbavc;abfaocefcsGcitfgOawBdbaOarBdlavalazfglcsGcdtfawBdbavc;abfaocdfcsGcitfgraxBdbarawBdlaocifhoabaHfhbalaPfhlasaPfhxxekdnaeaD9nmbc9:hoxlkaxcbaeRbbgwEgHarc;:eSgrfhsawcsGhOdndnawcl4gAmbascefhzxekashzavalaA9RcsGcdtfydbhskdndnaOmbazcefhxxekazhxavalaw9RcsGcdtfydbhzkdndnarTmbaecefhrxekaecdfhrae8SbegPcFeGhwdnaPcu9kmbaecofhHawcFbGhwcrhedninar8SbbgPcFbGaetawVhwaPcu9kmearcefhraecrfgec8J9hmbkaHhrxekarcefhrkawce4cbawceG9R7amfgmhHkdndnaAcsSmbarhwxekarcefhwar8SbbgecFeGhPdnaecu9kmbarcvfhsaPcFbGhPcrhedninaw8SbbgrcFbGaetaPVhParcu9kmeawcefhwaecrfgec8J9hmbkashwxekawcefhwkaPce4cbaPceG9R7amfgmhskdndnaOcsSmbawhexekawcefheaw8SbbgrcFeGhPdnarcu9kmbawcvfhzaPcFbGhPcrhrdninae8SbbgwcFbGartaPVhPawcu9kmeaecefhearcrfgrc8J9hmbkazhexekaecefhekaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabaz87elabas87edabaH87ebcohrxekabazBdwabasBdlabaHBdbcxhrkavc;abfaocitfgwasBdbawaHBdlavalcdtfaHBdbavc;abfaocefcsGcitfgwazBdbawasBdlavalcefglcsGcdtfasBdbavc;abfaocdfcsGcitfgwaHBdbawazBdlavalaATaAcsSVfglcsGcdtfazBdbalaOTaOcsSVfhlaocifhoabarfhbkaocsGhoalcsGhlaicefgiaq6mbkkcbc99aeaDSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk;Toio97eue97aec98Ghedndnadcl9hmbaeTmecbhdinababpbbbgicKp:RecKp:Sep;6eglaicwp:RecKp:Sep;6ealp;Geaiczp:RecKp:Sep;6egvp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgwp9op9rp;Keglpxbb;:9cbb;:9cbb;:9cbb;:9calalp;Meaoaop;Meavaravawp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFbbbFbbbFbbbFbbbp9oaipxbbbFbbbFbbbFbbbFp9op9qalavp;Mearp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaoavp;Mearp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgDaDpbbbgipxbbbbbbFFbbbbbbFFgwp9oabpbbbgoaipmbediwDqkzHOAKY8AEgvczp:Reczp:Sep;6eglaoaipmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eavczp:Sep;6egvp;Gealp;Gep;Kep;Legipxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgqp9op9rp;Keglpxb;:FSb;:FSb;:FSb;:FSalalp;Meaiaip;Meavaravaqp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbp9oaiavp;Mearp;Keczp:Rep9qgialavp;Mearp;KepxFFbbFFbbFFbbFFbbp9oglpmwDKYqk8AExm35Ps8E8Fp9qpkbbabaoawp9oaialpmbezHdiOAlvCXorQLp9qpkbbabcafhbadclfgdae6mbkkk;2ileue97euo97dnaec98GgiTmbcbheinabcKfpx:ji:1S:ji:1S:ji:1S:ji:1SabpbbbglabczfgvpbbbgopmlvorxmPsCXQL358E8Fgrczp:Segwpxibbbibbbibbbibbbp9qp;6egDp;NegqaDaDp;MegDaDp;KealaopmbediwDqkzHOAKY8AEgDczp:Reczp:Sep;6eglalp;MeaDczp:Sep;6egoaop;Mearczp:Reczp:Sep;6egrarp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jep;Mepxbbn0bbn0bbn0bbn0gDp;KepxFFbbFFbbFFbbFFbbgkp9oaqaop;MeaDp;Keczp:Rep9qgoaqalp;MeaDp;Keakp9oaqarp;MeaDp;Keczp:Rep9qgDpmwDKYqk8AExm35Ps8E8Fglp5eawclp:RegqpEi:T:j83ibavalp5baqpEd:T:j83ibabcwfaoaDpmbezHdiOAlvCXorQLgDp5eaqpEe:T:j83ibabaDp5baqpEb:T:j83ibabcafhbaeclfgeai6mbkkkuee97dnadcd4ae2c98GgeTmbcbhdinababpbbbgicwp:Recwp:Sep;6eaicep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepkbbabczfhbadclfgdae6mbkkk:Sodw97euaec98Ghedndnadcl9hmbaeTmecbhdinabpxbbuJbbuJbbuJbbuJabpbbbgicKp:TeglaicYp:Tep9qgvcdp:Teavp9qgvclp:Teavp9qgop;6ep;Negvaicwp:RecKp:SegraipxFbbbFbbbFbbbFbbbgwp9ogDp:Uep;6ep;Mepxbbn0bbn0bbn0bbn0gqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9oavaDarp:Xeaiczp:RecKp:Segip:Uep;6ep;Meaqp;Keawp9op9qavaDaraip:Uep:Xep;6ep;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qavaoalcep:Rep9oalpxebbbebbbebbbebbbp9op9qp;6ep;Meaqp;KecKp:Rep9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgkpxbFu9hbFu9hbFu9hbFu9habpbbbglakpbbbgrpmlvorxmPsCXQL358E8Fgvczp:TegqavcHp:Tep9qgicdp:Teaip9qgiclp:Teaip9qgicwp:Teaip9qgop;6ep;NegialarpmbediwDqkzHOAKY8AEgDpxFFbbFFbbFFbbFFbbglp9ograDczp:Segwp:Ueavczp:Reczp:SegDp:Xep;6ep;Mepxbbn0bbn0bbn0bbn0gvp;Kealp9oaiarawaDp:Uep:Xep;6ep;Meavp;Keczp:Rep9qgwaiaoaqcep:Rep9oaqpxebbbebbbebbbebbbp9op9qp;6ep;Meavp;Keczp:ReaiaDarp:Uep;6ep;Meavp;Kealp9op9qgipmwDKYqk8AExm35Ps8E8FpkbbabawaipmbezHdiOAlvCXorQLpkbbabcafhbadclfgdae6mbkkk9teiucbcbydj:G:cjbgeabcifc98GfgbBdj:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkxebcj:Gdklz:zbb";
      var detector = new Uint8Array([
        0,
        97,
        115,
        109,
        1,
        0,
        0,
        0,
        1,
        4,
        1,
        96,
        0,
        0,
        3,
        3,
        2,
        0,
        0,
        5,
        3,
        1,
        0,
        1,
        12,
        1,
        0,
        10,
        22,
        2,
        12,
        0,
        65,
        0,
        65,
        0,
        65,
        0,
        252,
        10,
        0,
        0,
        11,
        7,
        0,
        65,
        0,
        253,
        15,
        26,
        11
      ]);
      var wasmpack = new Uint8Array([
        32,
        0,
        65,
        2,
        1,
        106,
        34,
        33,
        3,
        128,
        11,
        4,
        13,
        64,
        6,
        253,
        10,
        7,
        15,
        116,
        127,
        5,
        8,
        12,
        40,
        16,
        19,
        54,
        20,
        9,
        27,
        255,
        113,
        17,
        42,
        67,
        24,
        23,
        146,
        148,
        18,
        14,
        22,
        45,
        70,
        69,
        56,
        114,
        101,
        21,
        25,
        63,
        75,
        136,
        108,
        28,
        118,
        29,
        73,
        115
      ]);
      if (typeof WebAssembly !== "object") {
        return {
          supported: false
        };
      }
      var wasm = WebAssembly.validate(detector) ? unpack(wasm_simd) : unpack(wasm_base);
      var instance;
      var ready = WebAssembly.instantiate(wasm, {}).then(function(result) {
        instance = result.instance;
        instance.exports.__wasm_call_ctors();
      });
      function unpack(data) {
        var result = new Uint8Array(data.length);
        for (var i = 0; i < data.length; ++i) {
          var ch = data.charCodeAt(i);
          result[i] = ch > 96 ? ch - 97 : ch > 64 ? ch - 39 : ch + 4;
        }
        var write = 0;
        for (var i = 0; i < data.length; ++i) {
          result[write++] = result[i] < 60 ? wasmpack[result[i]] : (result[i] - 60) * 64 + result[++i];
        }
        return result.buffer.slice(0, write);
      }
      function decode2(instance2, fun, target, count, size, source, filter) {
        var sbrk = instance2.exports.sbrk;
        var count4 = count + 3 & ~3;
        var tp = sbrk(count4 * size);
        var sp = sbrk(source.length);
        var heap = new Uint8Array(instance2.exports.memory.buffer);
        heap.set(source, sp);
        var res = fun(tp, count, size, sp, source.length);
        if (res == 0 && filter) {
          filter(tp, count4, size);
        }
        target.set(heap.subarray(tp, tp + count * size));
        sbrk(tp - sbrk(0));
        if (res != 0) {
          throw new Error("Malformed buffer data: " + res);
        }
      }
      var filters = {
        NONE: "",
        OCTAHEDRAL: "meshopt_decodeFilterOct",
        QUATERNION: "meshopt_decodeFilterQuat",
        EXPONENTIAL: "meshopt_decodeFilterExp",
        COLOR: "meshopt_decodeFilterColor"
      };
      var decoders = {
        ATTRIBUTES: "meshopt_decodeVertexBuffer",
        TRIANGLES: "meshopt_decodeIndexBuffer",
        INDICES: "meshopt_decodeIndexSequence"
      };
      var workers = [];
      var requestId = 0;
      function createWorker(url) {
        var worker = {
          object: new Worker(url),
          pending: 0,
          requests: {}
        };
        worker.object.onmessage = function(event) {
          var data = event.data;
          worker.pending -= data.count;
          worker.requests[data.id][data.action](data.value);
          delete worker.requests[data.id];
        };
        return worker;
      }
      function initWorkers(count) {
        var source = "self.ready = WebAssembly.instantiate(new Uint8Array([" + new Uint8Array(wasm) + "]), {}).then(function(result) { result.instance.exports.__wasm_call_ctors(); return result.instance; });self.onmessage = " + workerProcess.name + ";" + decode2.toString() + workerProcess.toString();
        var blob = new Blob([source], { type: "text/javascript" });
        var url = URL.createObjectURL(blob);
        for (var i = workers.length; i < count; ++i) {
          workers[i] = createWorker(url);
        }
        for (var i = count; i < workers.length; ++i) {
          workers[i].object.postMessage({});
        }
        workers.length = count;
        URL.revokeObjectURL(url);
      }
      function decodeWorker(count, size, source, mode, filter) {
        var worker = workers[0];
        for (var i = 1; i < workers.length; ++i) {
          if (workers[i].pending < worker.pending) {
            worker = workers[i];
          }
        }
        return new Promise(function(resolve, reject) {
          var data = new Uint8Array(source);
          var id = ++requestId;
          worker.pending += count;
          worker.requests[id] = { resolve, reject };
          worker.object.postMessage({ id, count, size, source: data, mode, filter }, [data.buffer]);
        });
      }
      function workerProcess(event) {
        var data = event.data;
        self.ready.then(function(instance2) {
          if (!data.id) {
            return self.close();
          }
          try {
            var target = new Uint8Array(data.count * data.size);
            decode2(instance2, instance2.exports[data.mode], target, data.count, data.size, data.source, instance2.exports[data.filter]);
            self.postMessage({ id: data.id, count: data.count, action: "resolve", value: target }, [target.buffer]);
          } catch (error) {
            self.postMessage({ id: data.id, count: data.count, action: "reject", value: error });
          }
        });
      }
      return {
        ready,
        supported: true,
        useWorkers: function(count) {
          initWorkers(count);
        },
        decodeVertexBuffer: function(target, count, size, source, filter) {
          decode2(instance, instance.exports.meshopt_decodeVertexBuffer, target, count, size, source, instance.exports[filters[filter]]);
        },
        decodeIndexBuffer: function(target, count, size, source) {
          decode2(instance, instance.exports.meshopt_decodeIndexBuffer, target, count, size, source);
        },
        decodeIndexSequence: function(target, count, size, source) {
          decode2(instance, instance.exports.meshopt_decodeIndexSequence, target, count, size, source);
        },
        decodeGltfBuffer: function(target, count, size, source, mode, filter) {
          decode2(instance, instance.exports[decoders[mode]], target, count, size, source, instance.exports[filters[filter]]);
        },
        decodeGltfBufferAsync: function(count, size, source, mode, filter) {
          if (workers.length > 0) {
            return decodeWorker(count, size, source, decoders[mode], filters[filter]);
          }
          return ready.then(function() {
            var target = new Uint8Array(count * size);
            decode2(instance, instance.exports[decoders[mode]], target, count, size, source, instance.exports[filters[filter]]);
            return target;
          });
        }
      };
    })();
  }
});

// node_modules/meshoptimizer/meshopt_simplifier.js
var MeshoptSimplifier;
var init_meshopt_simplifier = __esm({
  "node_modules/meshoptimizer/meshopt_simplifier.js"() {
    MeshoptSimplifier = (function() {
      var wasm = "b9H79Tebbbe;veC9Geueu9Geub9Gbb9Gsuuuuuuuuuuuu99uueu9Gvuuuuub9Gruuuuuuub9Gouuuuuue999Gvuuuuueu9Gzuuuuuuuuuuu99uuuub9Gquuuuuuu99uueu9GPuuuuuuuuuuu99uueu9Gquuuuuuuu99ueu9Gruuuuuu99eu9Gwuuuuuu99ueu9Giuuue999GDuuuuuuuuueu9Gkuuuuuuuu99uub9Gluuuueu9Gluuuub9Giuuueui3EdilvorlwDiqkrxmPszdHObAAbeAlve9Weiiviebeoweuecj:Gdkr:Sdmo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bbz9TW79O9V9Wt9F79P9T9W29P9M95bw8E9TW79O9V9Wt9F79P9T9W29P9M959x9Pt9OcttV9P9I91tW7bD8A9TW79O9V9Wt9F79P9T9W29P9M959x9Pt9O9v9W9K9HtWbqQ9TW79O9V9Wt9F79P9T9W29P9M959t29V9W9W95bkX9TW79O9V9Wt9F79P9T9W29P9M959qV919UWbmQ9TW79O9V9Wt9F79P9T9W29P9M959q9V9P9Ut7bPX9TW79O9V9Wt9F79P9T9W29P9M959t9J9H2WbsP9TW79O9V9Wt9FVW9TW79Obza9TW79O9V9Wt9F9V9Wt9P9T9P96W9wWVtW94SWt9J9O9sW9T9H9WbA59TW79O9V9Wt9F9NW9UWV9HtW9q9V79Pt9P9V9U9sW9T9H9WbCl79IV9RbXDwebcekdKYq:p:1dElbzOk:Q:tekYue99iuQ99eui99Due99xue9:w998Jjjjjbcj;sb9Rgs8Kjjjjbcbhzasc:Cefcbc;Kbz:xjjjb8AdnabaeSmbabaeadcdtz:wjjjb8AkdnamcdGTmbalcrfci4cbyd;y:L:cjbHjjjjbbhHasc:Cefasyd;8egecdtfaHBdbasaecefBd;8ecbhlcbhednadTmbabheadhOinaHaeydbci4fcb86bbaeclfheaOcufgOmbkcbhlabheadhOinaHaeydbgAci4fgCaCRbbgCceaAcrGgAtV86bbaCcu7aA4ceGalfhlaeclfheaOcufgOmbkcualcdtalcFFFFi0Ehekaecbyd;y:L:cjbHjjjjbbhzasc:Cefasyd;8egecdtfazBdbasaecefBd;8ealcd4alfhOcehHinaHgecethHaeaO6mbkcbhXcuaecdtgOaecFFFFi0Ecbyd;y:L:cjbHjjjjbbhHasc:Cefasyd;8egAcdtfaHBdbasaAcefBd;8eaHcFeaOz:xjjjbhQdnadTmbaecufhLcbhKindndnaQabaKcdtfgYydbgAc:v;t;h;Ev2aLGgOcdtfgCydbgHcuSmbceheinazaHcdtfydbaASmdaOaefhHaecefheaQaHaLGgOcdtfgCydbgHcu9hmbkkazaXcdtfaABdbaCaXBdbaXhHaXcefhXkaYaHBdbaKcefgKad9hmbkkaQcbyd;C:L:cjbH:bjjjbbasasyd;8ecufBd;8ekcbh8AcualcefgecdtaecFFFFi0Ecbyd;y:L:cjbHjjjjbbhKasc:Cefasyd;8egecdtfaKBdbasaKBdNeasaecefBd;8ecuadcitadcFFFFe0Ecbyd;y:L:cjbHjjjjbbhEasc:Cefasyd;8egecdtfaEBdbasaEBd:yeasaecefBd;8eascNefabadalcbz:cjjjbcualcdtgealcFFFFi0Eg3cbyd;y:L:cjbHjjjjbbhHasc:Cefasyd;8egOcdtfaHBdbasaOcefBd;8ea3cbyd;y:L:cjbHjjjjbbhXasc:Cefasyd;8egOcdtfaXBdbasaOcefBd;8eaHaXaialavazasc:Cefz:djjjbalcbyd;y:L:cjbHjjjjbbh5asc:Cefasyd;8egOcdtfa5BdbasaOcefBd;8ea3cbyd;y:L:cjbHjjjjbbhOasc:Cefasyd;8egAcdtfaOBdbasaAcefBd;8ea3cbyd;y:L:cjbHjjjjbbhAasc:Cefasyd;8egCcdtfaABdbasaCcefBd;8eaOcFeaez:xjjjbh8EaAcFeaez:xjjjbh8FdnalTmbindnaKa8AgAcefg8AcdtfydbgCaKaAcdtgefydbgOSmbaCaO9RhYaEaOcitfhaa8Faefhha8EaefhLcbhCindndnaaaCcitfydbgQaA9hmbaLaABdbahaABdbxekdnaKaQcdtggfgeclfydbgOaeydbgeSmbaOae9RhOaEaecitfheinaeydbaASmdaecwfheaOcufgOmbkka8FagfgeaAaQaeydbcuSEBdbaLaQaAaLydbcuSEBdbkaCcefgCaY9hmbkka8Aal9hmbkaHhOaXhAa8EhQa8FhCcbheindndnaeaOydbgL9hmbdnaeaAydbgL9hmbaQydbhLdnaCydbgYcu9hmbaLcu9hmba5aefcb86bbxikdnaYcuSmbaLcuSmbaeaYSmbaHaYcdtfydbaHaLcdtfydb9hmba5aefcd86bbxika5aefhadnaeaYSmbaeaLSmbaace86bbxikaacv86bbxdkdnaeaXaLcdtgYfydb9hmbdnaCydbgacuSmbaeaaSmbaQydbggcuSmbaeagSmba8FaYfydbghcuSmbahaLSmba8EaYfydbgYcuSmbaYaLSmbaHaacdtfydbgLaHaYcdtfydb9hmbaLaHagcdtfydbgYSmbaYaHahcdtfydb9hmba5aefcd86bbxika5aefcv86bbxdka5aefcv86bbxeka5aefa5aLfRbb86bbkaOclfhOaAclfhAaQclfhQaCclfhCalaecefge9hmbkdnamcaGTmbcbh8Jindndna5a8Jfg8KRbbg8Lc9:fPlbeebekdndndnaHa8Jcdtfydbgea8J9hmbcbhYcbh8MaqTmednazTmbcbh8Ma8JheinaqazaecdtgefydbfRbbce4a8MVceGh8MaXaefydbgea8J9hmbxikkcbh8Ma8JheinaqaefRbbce4a8MVceGh8MaXaecdtfydbgea8J9hmbxdkka5aefRbbhexeka8JheindnaKaecdtg8AfgeclfydbgOaeydbgeSmbaOae9RhgaEaecitfhhaHa8AfhacbhLinahaLcitfydbgQhednindnaKaecdtgCfgeclfydbgOaeydbgeSmbaOae9RhOaEaecitfheaaydbhAdninaHaeydbcdtfydbaASmeaecwfheaOcufgOTmdxbkkcbhexdkaXaCfydbgeaQ9hmbkcehekaYaeVhYaLcefgLag9hmbkkaXa8Afydbgea8J9hmbka8LclciaYceGEa8MEheka8Kae86bbka8Jcefg8Jal9hmbkkdnaqTmbdndnazTmbazheaHhOalhAindnaqaeydbfRbbceGTmba5aOydbfcv86bbkaeclfheaOclfhOaAcufgAmbxdkkaqheaHhOalhAindnaeRbbceGTmba5aOydbfcv86bbkaecefheaOclfhOaAcufgAmbkkaHhealhAa5hOindna5aeydbfRbbcv9hmbaOcv86bbkaeclfheaOcefhOaAcufgAmbkkamceGTmba5healhOindndnaeRbbcufPlbeebekaecv86bbkaecefheaOcufgOmbkkcbh8Ncualcx2alc;v:Q;v:Qe0Ecbyd;y:L:cjbHjjjjbbh8Kasc:Cefasyd;8egecdtfa8KBdbasaecefBd;8eascbBd:qeas9cb83i1ea8Kaialavazasc1efz:ejjjbhydndnaDmbcbh8PcbhaxekcbhaawhecbhOindnaeIdbJbbbb9ETmbasaacdtfaOBdbaacefhakaeclfheaDaOcefgO9hmbkcuaaal2gecdtaecFFFFi0Ecbyd;y:L:cjbHjjjjbbh8Pasc:Cefasyd;8egecdtfa8PBdbasaecefBd;8ealTmbdnaambcbhaxekarcd4hgdnazTmbaacdthhcbhLa8PhYinaoazaLcdtfydbag2cdtfhQasheaYhOaahAinaOaQaeydbcdtgCfIdbawaCfIdbNUdbaeclfheaOclfhOaAcufgAmbkaYahfhYaLcefgLal9hmbxdkkaacdthhcbhLa8PhYinaoaLag2cdtfhQasheaYhOaahAinaOaQaeydbcdtgCfIdbawaCfIdbNUdbaeclfheaOclfhOaAcufgAmbkaYahfhYaLcefgLal9hmbkkcualc8S2gOalc;D;O;f8U0EgCcbyd;y:L:cjbHjjjjbbheasc:Cefasyd;8egAcdtfaeBdbasaAcefBd;8eaecbaOz:xjjjbhIcbh8RcbhgdnaaTmbcbh8NaCcbyd;y:L:cjbHjjjjbbhgasc:Cefasyd;8egecdtfagBdbasaecefBd;8eagcbaOz:xjjjb8Acuaaal2gecltgOaecFFFFb0Ecbyd;y:L:cjbHjjjjbbh8Rasc:Cefasyd;8egecdtfa8RBdbasaecefBd;8ea8RcbaOz:xjjjb8AamcjjjjdGTmbcualcltgealcFFFFb0Ecbyd;y:L:cjbHjjjjbbh8Nasc:Cefasyd;8egOcdtfa8NBdbasaOcefBd;8ea8Ncbaez:xjjjb8AkdnadTmbcbhQabhOina8KaOclfydbgLcx2fgeIdba8KaOydbgYcx2fgAIdbg8S:tgRa8KaOcwfydbghcx2fgCIdlaAIdlg8U:tg8VNaeIdla8U:tg8WaCIdba8S:tg8XN:tg8Ya8YNa8WaCIdwaAIdwg8Z:tg80NaeIdwa8Z:tg8Wa8VN:tg81a81Na8Wa8XNaRa80N:tg80a80NMMg8V:rhBa8Yh8Xa80h8Wa81hRdna8VJbbbb9EgATmba8YaB:vh8Xa80aB:vh8Wa81aB:vhRkaIaHaYcdtfydbgCc8S2fgeaRaB:rg8VaRNNg83aeIdbMUdbaea8Wa8Va8WNgUNg85aeIdlMUdlaea8Xa8Va8XNg86Ng87aeIdwMUdwaeaRaUNgUaeIdxMUdxaea86aRNg88aeIdzMUdzaea8Wa86Ng89aeIdCMUdCaeaRa8Va8Xa8ZNaRa8SNa8Ua8WNMM:mg8:Ng86NgRaeIdKMUdKaea8Wa86Ng8WaeId3MUd3aea8Xa86Ng8XaeIdaMUdaaea86a8:Ng86aeId8KMUd8Kaea8VaeIdyMUdyaIaHaLcdtfydbgLc8S2fgea83aeIdbMUdbaea85aeIdlMUdlaea87aeIdwMUdwaeaUaeIdxMUdxaea88aeIdzMUdzaea89aeIdCMUdCaeaRaeIdKMUdKaea8WaeId3MUd3aea8XaeIdaMUdaaea86aeId8KMUd8Kaea8VaeIdyMUdyaIaHahcdtfydbgYc8S2fgea83aeIdbMUdbaea85aeIdlMUdlaea87aeIdwMUdwaeaUaeIdxMUdxaea88aeIdzMUdzaea89aeIdCMUdCaeaRaeIdKMUdKaea8WaeId3MUd3aea8XaeIdaMUdaaea86aeId8KMUd8Kaea8VaeIdyMUdydna8NTmbdnaATmba8YaB:vh8Ya80aB:vh80a81aB:vh81ka8NaCcltfgeaBJbbbZNgRa80Ng8VaeIdlMUdlaeaRa8YNg8WaeIdwMUdwaeaRa81Ng8XaeIdbMUdbaeaRa8S:ma81Na8Ua80N:ta8Za8YN:tNgRaeIdxMUdxa8NaLcltfgea8VaeIdlMUdlaea8WaeIdwMUdwaea8XaeIdbMUdbaeaRaeIdxMUdxa8NaYcltfgea8VaeIdlMUdlaea8WaeIdwMUdwaea8XaeIdbMUdbaeaRaeIdxMUdxkaOcxfhOaQcifgQad6mbkkdnalTmbJq;x8J88J;n;m;m89J:v:;;w8ZamczGEamc;abGEh80cbhOaHhCazhQaIhea8KhAindnaOaCydb9hmbaOhLdnazTmbaQydbhLka80hRdnaqTmbJbbjZa80aqaLfRbbclGEhRkaecxfgLaLIdbJbbbbMUdbaeczfgLaLIdbJbbbbMUdbaecCfgLaLIdbJbbbbMUdbaeaRaecyfgLIdbg8YNgRaeIdbMUdbaeclfgYaRaYIdbMUdbaecwfgYaRaYIdbMUdbaecKfgYaYIdbaAIdbg8WaRN:tUdbaAcwfIdbh8Vaec3fgYaYIdbaRaAclfIdbg8XN:tUdbaecafgYaYIdbaRa8VN:tUdbaec8KfgYIdbh81aLa8YaRMUdbaYa81aRa8Va8VNa8Wa8WNa8Xa8XNMMNMUdbkaCclfhCaQclfhQaec8SfheaAcxfhAalaOcefgO9hmbkkdnadTmbcbh8AabhLinaba8AcdtfhYcbheindna5aLaefydbgCfRbbgOTmba5aYaec:G:G:cjbfydbcdtfydbgQfRbbcFeGgATmbdnaOclSghmbaOci6mbaAclSmbaAcd0mekdnaOcd0mba8EaCcdtfydbaQ9hmekdnaAcd0mba8FaQcdtfydbaC9hmekdndnahmbaAcl9hmekaOciSmeaAciSmekJbbbZJbbbZJbbacaAcdSEaOcdSEhUdna8KaYaec:K:G:cjbfydbcdtfydbcx2fgOIdwa8KaCcx2fgAIdwg86:tg8Sa8KaQcx2fghIdwa86:tg8Xa8XNahIdbaAIdbg8U:tg80a80NahIdlaAIdlg8Z:tg8Va8VNMMg81Na8Xa8Sa8XNaOIdba8U:tg83a80Na8VaOIdla8Z:tg85NMMg8WN:tg8Ya8YNa83a81Na80a8WN:tgRaRNa85a81Na8Va8WN:tg8Wa8WNMMgBJbbbb9ETmba8YaB:rgB:vh8Ya8WaB:vh8WaRaB:vhRkaUa81:rNgBa8Ya86NaRa8UNa8Za8WNMM:mg81Ng87a81Nh88a80a85Na8Va83N:tg81a81Na8Va8SNa8Xa85N:tg8Va8VNa8Xa83Na80a8SN:tg8Xa8XNMMg83:rh80a8Ya87Nh85a8Wa87Nh89aRa87Nh87a8WaBa8YNg8SNh8:a8SaRNhZaRaBa8WNgnNhca8Ya8SNh8Ya8WanNh8WaRaBaRNNh8Sdna83Jbbbb9ETmba81a80:vh81a8Xa80:vh8Xa8Va80:vh8VkaIaHaCcdtfydbc8S2fgOaOIdba8Sa8VaUa80:rNgRa8VNNMg80MUdbaOa8Wa8XaRa8XNg8SNMg83aOIdlMUdlaOa8Ya81aRa81Ng8WNMg8YaOIdwMUdwaOaca8Va8SNMg8SaOIdxMUdxaOaZa8Wa8VNMgUaOIdzMUdzaOa8:a8Xa8WNMg8WaOIdCMUdCaOa87a8VaRa81a86Na8Va8UNa8Za8XNMMg86:mNgRNMg8VaOIdKMUdKaOa89a8XaRNMg8XaOId3MUd3aOa85a81aRNMg81aOIdaMUdaaOa88a86aRN:tgRaOId8KMUd8KaOaBaOIdyMUdyaIaHaQcdtfydbc8S2fgOa80aOIdbMUdbaOa83aOIdlMUdlaOa8YaOIdwMUdwaOa8SaOIdxMUdxaOaUaOIdzMUdzaOa8WaOIdCMUdCaOa8VaOIdKMUdKaOa8XaOId3MUd3aOa81aOIdaMUdaaOaRaOId8KMUd8KaOaBaOIdyMUdykaeclfgecx9hmbkaLcxfhLa8Acifg8Aad6mbkkdnamcjeGTmbalTmbcbh9cindnaKa9cgecdtgOfydbghaKaecefg9ccdtfydbg8M9pmba8Kaecx2fhDaIaHaOfydbgCc8S2fh8AindnaHaEahcitfgeydbgLcdtfydbg8JaC0mbaeydlh8LcuhAaLheindnaKaecdtgYfgeclfydbgOaeydbgeSmbaOae9RhOaEaecitfheindnaHaeydbcdtfydbaC9hmbaAcu9hhQaLhAaQmbaeclfydbhAkaecwfheaOcufgOmbkkaXaYfydbgeaL9hmbkaAaLSmbaAcuSmba8KaLcx2fgeIdbaDIdbg81:tgRa8Ka8Lcx2fgOIdlaDIdlg80:tg8XNaeIdla80:tg8VaOIdba81:tg8YN:tg86a8KaAcx2fgAIdba81:tg8Za8VNaAIdla80:tg83aRN:tg8SNa8VaOIdwaDIdwgB:tg8UNaeIdwaB:tg8Wa8XN:tg85a83a8WNaAIdwaB:tg87a8VN:tgUNa8Wa8YNaRa8UN:tg88a87aRNa8Za8WN:tg89NMMa86a86Na85a85Na88a88NMM:rJ:A:z9z:;Na8Sa8SNaUaUNa89a89NMM:rN9Gmbdna8Ua8Wa8WNaRaRNa8Va8VNMMg8SNa8Wa8Ua8WNa8YaRNa8Va8XNMMg86N:tg8Ua8UNa8Ya8SNaRa86N:tg8Ya8YNa8Xa8SNa8Va86N:tg86a86NMMg8XJbbbb9ETmba8Ua8X:rg8X:vh8Ua86a8X:vh86a8Ya8X:vh8Yka8S:rg8Xa8UaBNa8Ya81Na80a86NMM:mgUNg85aUNhUa8Ua85Nh88a86a85Nh89a8Ya85Nh8:a86a8Xa8UNg85NhZa85a8YNhna8Ya8Xa86NgcNhJa8Ua85Nh8Ua86acNh86a8Ya8Xa8YNNh85dna87a8SNa8Wa87a8WNa8ZaRNa8Va83NMMg8YN:tg8Wa8WNa8Za8SNaRa8YN:tgRaRNa83a8SNa8Va8YN:tg8Va8VNMMg8YJbbbb9ETmba8Wa8Y:rg8Y:vh8Wa8Va8Y:vh8VaRa8Y:vhRka8Aa8AIdba85aRa8XaRNNMg8SMUdba8Aa86a8Va8Xa8VNg8ZNMg86a8AIdlMUdla8Aa8Ua8Wa8Xa8WNg8YNMg8Ua8AIdwMUdwa8AaJaRa8ZNMg8Za8AIdxMUdxa8Aana8YaRNMg83a8AIdzMUdza8AaZa8Va8YNMg85a8AIdCMUdCa8Aa8:aRa8Xa8WaBNaRa81Na80a8VNMMg81:mNg8YNMgRa8AIdKMUdKa8Aa89a8Va8YNMg8Va8AId3MUd3a8Aa88a8Wa8YNMg8Wa8AIdaMUdaa8AaUa81a8YN:tg8Ya8AId8KMUd8Ka8Aa8Xa8XMg8Xa8AIdyMUdyaIa8Jc8S2fgea8SaeIdbMUdbaea86aeIdlMUdlaea8UaeIdwMUdwaea8ZaeIdxMUdxaea83aeIdzMUdzaea85aeIdCMUdCaeaRaeIdKMUdKaea8VaeId3MUd3aea8WaeIdaMUdaaea8YaeId8KMUd8Kaea8XaeIdyMUdykahcefgha8M9hmbkka9cal9hmbkkdnadTmbaaTmbcbhYinJbbbbh80a8KabaYcdtfgeclfydbgLcx2fgOIdwa8Kaeydbghcx2fgAIdwg8Z:tg8Va8VNaOIdbaAIdbg83:tg8Wa8WNaOIdlaAIdlg85:tg8Xa8XNMMg8Sa8Kaecwfydbg8Acx2fgeIdwa8Z:tg8YNa8Va8YNa8WaeIdba83:tg81Na8XaeIdla85:tgBNMMgRa8VN:tJbbbbJbbjZa8Sa8Ya8YNa81a81NaBaBNMMg8UNaRaRN:tg86:va86Jbbbb9BEg86Nh88a8Ua8VNaRa8YN:ta86Nh89a8SaBNaRa8XN:ta86Nh8:a8Ua8XNaRaBN:ta86NhZa8Sa81NaRa8WN:ta86Nhna8Ua8WNaRa81N:ta86Nhca8WaBNa8Xa81N:tgRaRNa8Xa8YNa8VaBN:tgRaRNa8Va81Na8Wa8YN:tgRaRNMM:rJbbbZNhRa8Pahaa2g8JcdtfhOa8Pa8Aaa2g8McdtfhAa8PaLaa2gDcdtfhCa8Z:mhJa85:mh9ea83:mhTascjdfheaahQJbbbbhBJbbbbh86Jbbbbh8SJbbbbh8UJbbbbh8ZJbbbbh83Jbbbbh85Jbbbbh87JbbbbhUinaecwfaRa89aCIdbaOIdbg8Y:tg8XNa88aAIdba8Y:tg81NMg8VNUdbaeclfaRaZa8XNa8:a81NMg8WNUdbaeaRaca8XNana81NMg8XNUdbaecxfaRaJa8VNa9ea8WNa8YaTa8XNMMMg8YNUdbaRa8Va8WNNa8ZMh8ZaRa8Va8XNNa8UMh8UaRa8Wa8XNNa8SMh8SaRa8Ya8YNNaUMhUaRa8Va8YNNa87Mh87aRa8Wa8YNNa85Mh85aRa8Xa8YNNa83Mh83aRa8Va8VNNa86Mh86aRa8Wa8WNNaBMhBaRa8Xa8XNNa80Mh80aOclfhOaCclfhCaAclfhAaeczfheaQcufgQmbkagahc8S2fgea80aeIdbMUdbaeaBaeIdlMUdlaea86aeIdwMUdwaea8SaeIdxMUdxaea8UaeIdzMUdzaea8ZaeIdCMUdCaea83aeIdKMUdKaea85aeId3MUd3aea87aeIdaMUdaaeaUaeId8KMUd8KaeaRaeIdyMUdyagaLc8S2fgea80aeIdbMUdbaeaBaeIdlMUdlaea86aeIdwMUdwaea8SaeIdxMUdxaea8UaeIdzMUdzaea8ZaeIdCMUdCaea83aeIdKMUdKaea85aeId3MUd3aea87aeIdaMUdaaeaUaeId8KMUd8KaeaRaeIdyMUdyaga8Ac8S2fgea80aeIdbMUdbaeaBaeIdlMUdlaea86aeIdwMUdwaea8SaeIdxMUdxaea8UaeIdzMUdzaea8ZaeIdCMUdCaea83aeIdKMUdKaea85aeId3MUd3aea87aeIdaMUdaaeaUaeId8KMUd8KaeaRaeIdyMUdya8Ra8JcltfhLcbhOaahCinaLaOfgeascjdfaOfgAIdbaeIdbMUdbaeclfgQaAclfIdbaQIdbMUdbaecwfgQaAcwfIdbaQIdbMUdbaecxfgeaAcxfIdbaeIdbMUdbaOczfhOaCcufgCmbka8RaDcltfhLcbhOaahCinaLaOfgeascjdfaOfgAIdbaeIdbMUdbaeclfgQaAclfIdbaQIdbMUdbaecwfgQaAcwfIdbaQIdbMUdbaecxfgeaAcxfIdbaeIdbMUdbaOczfhOaCcufgCmbka8Ra8McltfhLcbhOaahCinaLaOfgeascjdfaOfgAIdbaeIdbMUdbaeclfgQaAclfIdbaQIdbMUdbaecwfgQaAcwfIdbaQIdbMUdbaecxfgeaAcxfIdbaeIdbMUdbaOczfhOaCcufgCmbkaYcifgYad6mbkkcbhAdndnamcwGgSmbJbbbbh86cbh9hcbh9icbh6xekcbh9ha3cbyd;y:L:cjbHjjjjbbh6asc:Cefasyd;8egecdtfa6BdbasaecefBd;8ecua6alabadaHz:fjjjbgCcltaCcjjjjiGEcbyd;y:L:cjbHjjjjbbh9iasc:Cefasyd;8egecdtfa9iBdbasaecefBd;8ea9iaCa6a8Kalz:gjjjbJFFuuh86aCTmba9iheaChOinaeIdbgRa86a86aR9EEh86aeclfheaOcufgOmbkaCh9hkdnalTmbaKclfheaKydbhCa5hOalhQcbhAincbaeydbgLaC9RaORbbcpeGEaAfhAaOcefhOaeclfheaLhCaQcufgQmbkaAce4hAkcuadaA9Rcifg9kcx2a9kc;v:Q;v:Qe0Ecbyd;y:L:cjbHjjjjbbh0asc:Cefasyd;8egecdtfa0BdbasaecefBd;8ecua9kcdta9kcFFFFi0Ecbyd;y:L:cjbHjjjjbbh9masc:Cefasyd;8egecdtfa9mBdbasaecefBd;8ea3cbyd;y:L:cjbHjjjjbbh9nasc:Cefasyd;8egecdtfa9nBdbasaecefBd;8ealcbyd;y:L:cjbHjjjjbbh9oasc:Cefasyd;8egecdtfa9oBdbasaecefBd;8eaxaxNayJbbjZamclGEg9pa9pN:vh87JbbbbhUdnadak9nmbdna9kci6mbamcjdGh9qaaclth9ra0cwfh9sJbbbbh85JbbbbhUinascNefabadalaHz:cjjjbabh8Acbh3cbh9tinaba9tcdtfh8McbheindnaHa8AaefydbgAcdtghfydbgCaHa8Maec:W:G:cjbfydbcdtfydbgOcdtg8JfydbgQSmba5aOfRbbgYco2a5aAfRbbgLfRb;a:G:cjbg8LaLco2aYfgDRb;a:G:cjbg9cVcFeGTmbdnaQaC9nmbaDRb;W:G:cjbcFeGmekdnaLcufcFeGce0mbaYTmba8EahfydbaO9hmekdnaLTmbaYcufcFeGce0mba8Fa8JfydbaA9hmeka0a3cx2fgCaOaAa9ccFeGgQEBdlaCaAaOaQEBdbaCaQa8LGcb9hBdwa3cefh3kaeclfgecx9hmbkdna9tcifg9tad9pmba8Acxfh8Aa3cifa9k9nmekka3TmdcbhDinaIaHa0aDcx2fghydbgLcdtgCfydbg8Jc8S2fgeIdwa8KahydlgYcx2fgOIdwg8WNaeIdzaOIdbg8XNaeIdaMgRaRMMa8WNaeIdlaOIdlg8YNaeIdCa8WNaeId3MgRaRMMa8YNaeIdba8XNaeIdxa8YNaeIdKMgRaRMMa8XNaeId8KMMM:lhRJbbbbJbbjZaeIdyg8V:va8VJbbbb9BEh8Vdndnahydwg8MmbJFFuuhBxekJbbbbJbbjZaIaHaYcdtfydbc8S2fgeIdyg81:va81Jbbbb9BEaeIdwa8KaLcx2fgOIdwg81NaeIdzaOIdbg80NaeIdaMgBaBMMa81NaeIdlaOIdlgBNaeIdCa81NaeId3Mg81a81MMaBNaeIdba80NaeIdxaBNaeIdKMg81a81MMa80NaeId8KMMM:lNhBka8VaRNh80dnaaTmbagaLc8S2fgAIdwa8WNaAIdza8XNaAIdaMgRaRMMa8WNaAIdla8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8PaYaa2gQcdtfhOa8RaLaa2g8AcltfheaAIdyh81aahAinaOIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaOclfhOaeczfheaAcufgAmbkaR:lgRa81aRa819DEaRa9qEh8Sdndna8MmbJbbbbhRxekagaYc8S2fgAIdwa8KaLcx2fgeIdwg8WNaAIdzaeIdbg8XNaAIdaMgRaRMMa8WNaAIdlaeIdlg8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8Pa8AcdtfhOa8RaQcltfheaAIdyh81aahAinaOIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaOclfhOaeczfheaAcufgAmbkaR:lgRa81aRa819DEaRa9qEhRka80a8SMh80aBaRMhBdndndna5aLfRbbc9:fPibeedkdna8Fa8Ea8EaCfydbaYSEaXaCfydbgQcdtfydbgCcu9hmbaXaYcdtfydbhCkagaQc8S2fgAIdwa8KaCcx2fgeIdwg8WNaAIdzaeIdbg8XNaAIdaMgRaRMMa8WNaAIdlaeIdlg8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8PaCaa2g8AcdtfhOa8RaQaa2g8JcltfheaAIdyh81aahAinaOIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaOclfhOaeczfheaAcufgAmbkaR:lgRa81aRa819DEaRa9qEh8Sdndna8MmbJbbbbhRxekagaCc8S2fgAIdwa8KaQcx2fgeIdwg8WNaAIdzaeIdbg8XNaAIdaMgRaRMMa8WNaAIdlaeIdlg8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8Pa8JcdtfhOa8Ra8AcltfheaAIdyh81aahAinaOIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaOclfhOaeczfheaAcufgAmbkaR:lgRa81aRa819DEaRa9qEhRka80a8SMh80aBaRMhBxdkaXaCfydbgCaLSmbaHaYcdtfydbh8Aindndna8EaCcdtgQfydbgecuSmbaHaecdtfydba8ASmekdna8FaQfydbgecuSmbaHaecdtfydba8ASmekaYhekagaCc8S2fgAIdwa8Kaecx2fgOIdwg8WNaAIdzaOIdbg8XNaAIdaMgRaRMMa8WNaAIdlaOIdlg8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8Paeaa2cdtfhOa8RaCaa2cltfheaAIdyh81aahAinaOIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaOclfhOaeczfheaAcufgAmbka80aR:lgRa81aRa819DEaRa9qEMh80aXaQfydbgCaL9hmbkkdna5aYfRbbgeciSmbaecl9hmeka8MTmbaXaYcdtfydbgCaYSmbindndna8EaCcdtgQfydbgecuSmbaHaecdtfydba8JSmekdna8FaQfydbgecuSmbaHaecdtfydba8JSmekaLhekagaCc8S2fgAIdwa8Kaecx2fgOIdwg8WNaAIdzaOIdbg8XNaAIdaMgRaRMMa8WNaAIdlaOIdlg8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8Paeaa2cdtfhOa8RaCaa2cltfheaAIdyh81aahAinaOIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaOclfhOaeczfheaAcufgAmbkaBaR:lgRa81aRa819DEaRa9qEMhBaXaQfydbgCaY9hmbkkahaBa80aBa809DgeEUdwahaLaYaea8Mcb9hGgeEBdlahaYaLaeEBdbaDcefgDa39hmbkascjdfcbcj;qbz:xjjjb8Aa9shea3hOinascjdfaeydbcA4cF8FGgAcFAaAcFA6EcdtfgAaAydbcefBdbaecxfheaOcufgOmbkcbhecbhOinascjdfaefgAydbhCaAaOBdbaCaOfhOaeclfgecj;qb9hmbkcbhea9shOinascjdfaOydbcA4cF8FGgAcFAaAcFA6EcdtfgAaAydbgAcefBdba9maAcdtfaeBdbaOcxfhOa3aecefge9hmbkadak9RgAci9Uh9udnalTmbcbhea9nhOinaOaeBdbaOclfhOalaecefge9hmbkkcbh9va9ocbalz:xjjjbh9caAcO9Uh9wa9uce4h9tcbh8Lcbh8Mdnina0a9ma8Mcdtfydbcx2fg8JIdwgRa879Emea8La9u9pmeJFFuuh8Vdna9ta39pmba0a9ma9tcdtfydbcx2fIdwJbb;aZNh8VkdnaRa8V9ETmbaRaU9ETmba8La9w0mdkdna9caHa8JydlgDcdtg9xfg8AydbgAfg9yRbba9caHa8Jydbghcdtg9zfydbgefg9ARbbVmba5ahfRbbh9BdndnaKaecdtfgOclfydbgCaOydbgOSmbaCaO9RhCa8KaAcx2fhLa8Kaecx2fhYaEaOcitfheindna9naeydbcdtfydbgOaASmba9naeclfydbcdtfydbgQaASmbaOaQSmba8KaQcx2fgQIdba8KaOcx2fgOIdbg8W:tgRaYIdlaOIdlg8X:tg80NaQIdla8X:tg8VaYIdba8W:tgBN:tg8YaRaLIdla8X:tg8SNa8VaLIdba8W:tg8UN:tg8XNa8VaYIdwaOIdwg81:tg8ZNaQIdwa81:tg8Wa80N:tg80a8VaLIdwa81:tg83Na8Wa8SN:tg8VNa8WaBNaRa8ZN:tg81a8Wa8UNaRa83N:tgRNMMa8Ya8YNa80a80Na81a81NMMa8Xa8XNa8Va8VNaRaRNMMN:rJbbj8:N9FmikaecwfheaCcufgCmbkkdndna9Bc99fcFeGce0mba9na9zfaDBdbaXa9zfydbgeahSmeina8AydbhAdndna8EaecdtgOfydbgecuSmbaHaecdtfydbaASmekdna8FaOfydbgecuSmbaHaecdtfydbaASmekaDheka9naOfaeBdbaXaOfydbgeah9hmbxdkkdndna9BcFeGcdSmbaDhexekdna8Fa8Ea8Ea9zfydbaDSEaXa9zfydbghcdtfydbgecu9hmbaXa9xfydbheka9na9zfaDBdbka9nahcdtfaeBdbka9Ace86bba9yce86bba8JIdwgRaUaUaR9DEhUa9vcefh9vcecda9BcFeGceSEa8Lfh8Lxeka9tcefh9tka8Mcefg8Ma39hmbkka9vTmddnalTmbcbhLcbhhindna9nahcdtgefydbgAahSmbaHaAcdtfydbh8AdnahaHaefydb9hg8JmbaIa8Ac8S2fgeaIahc8S2fgOIdbaeIdbMUdbaeaOIdlaeIdlMUdlaeaOIdwaeIdwMUdwaeaOIdxaeIdxMUdxaeaOIdzaeIdzMUdzaeaOIdCaeIdCMUdCaeaOIdKaeIdKMUdKaeaOId3aeId3MUd3aeaOIdaaeIdaMUdaaeaOId8KaeId8KMUd8KaeaOIdyaeIdyMUdya8NTmba8Na8Acltfgea8NahcltfgOIdbaeIdbMUdbaeaOIdlaeIdlMUdlaeaOIdwaeIdwMUdwaeaOIdxaeIdxMUdxkaaTmbagaAc8S2fgeagahc8S2g8MfgOIdbaeIdbMUdbaeaOIdlaeIdlMUdlaeaOIdwaeIdwMUdwaeaOIdxaeIdxMUdxaeaOIdzaeIdzMUdzaeaOIdCaeIdCMUdCaeaOIdKaeIdKMUdKaeaOId3aeId3MUd3aeaOIdaaeIdaMUdaaeaOId8KaeId8KMUd8KaeaOIdyaeIdyMUdya9raA2hYa8RhOaahCinaOaYfgeaOaLfgAIdbaeIdbMUdbaeclfgQaAclfIdbaQIdbMUdbaecwfgQaAcwfIdbaQIdbMUdbaecxfgeaAcxfIdbaeIdbMUdbaOczfhOaCcufgCmbka8JmbJbbbbJbbjZaIa8MfgeIdygR:vaRJbbbb9BEaeIdwa8Ka8Acx2fgOIdwgRNaeIdzaOIdbg8VNaeIdaMg8Wa8WMMaRNaeIdlaOIdlg8WNaeIdCaRNaeId3MgRaRMMa8WNaeIdba8VNaeIdxa8WNaeIdKMgRaRMMa8VNaeId8KMMM:lNgRa85a85aR9DEh85kaLa9rfhLahcefghal9hmbkcbhOa8EheindnaeydbgAcuSmbdnaOa9naAcdtgCfydbgA9hmbcuhAa8EaCfydbgCcuSmba9naCcdtfydbhAkaeaABdbkaeclfhealaOcefgO9hmbkcbhOa8FheindnaeydbgAcuSmbdnaOa9naAcdtgCfydbgA9hmbcuhAa8FaCfydbgCcuSmba9naCcdtfydbhAkaeaABdbkaeclfhealaOcefgO9hmbkka85aUaaEh85cbhOabhecbhAindnaHa9naeydbcdtfydbgLcdtfydbgCaHa9naeclfydbcdtfydbgYcdtfydbgQSmbaCaHa9naecwfydbcdtfydbg8AcdtfydbghSmbaQahSmbabaOcdtfgCaLBdbaCcwfa8ABdbaCclfaYBdbaOcifhOkaecxfheaAcifgAad6mbkdndnaSmbaOhdxekdnaOak0mbaOhdxekdna86a859FmbaOhdxekJFFuuh86cbhdabhecbhAindna9ia6aeydbgCcdtfydbcdtfIdbgRa859ETmbaeclf8Pdbh9CabadcdtfgQaCBdbaQclfa9C83dbaRa86a86aR9EEh86adcifhdkaecxfheaAcifgAaO6mbkkadak0mbxdkkascNefabadalaHz:cjjjbkdndnadak0mbadhYxekdnaSmbadhYxekdna86a879FmbadhYxekcehQina86Jbb;aZNgRa87aRa879DEh8WJbbbbhRdna9hTmba9ihea9hhOinaeIdbg8VaRa8Va8W9FEaRa8VaR9EEhRaeclfheaOcufgOmbkkJFFuuh86cbhYabhecbhOindna9ia6aeydbgAcdtfydbcdtfIdbg8Va8W9ETmbaeclf8Pdbh9CabaYcdtfgCaABdbaCclfa9C83dba8Va86a86a8V9EEh86aYcifhYkaecxfheaOcifgOad6mbkdnaQaYad9hVceGmbadhYxdkaRaUaUaR9DEhUaYak9nmecbhQaYhda86a879FmbkkdnamcjjjjdGTmba9ocbalz:xjjjbh8AdnaYTmbabheaYhOina8AaeydbgAfce86bba8AaHaAcdtfydbfce86bbaeclfheaOcufgOmbkkascNefabaYalaHz:cjjjbdndnalTmbcbhCindna8AaCfRbbTmbdna5aCfRbbPlbeebekdnaHaCcdtgLfydbgeaCSmba8KaCcx2fgOa8Kaecx2fgeydwBdwaOae8Pdb83dbxekaIaCc8S2fgQIdygnanJL:3;rUNgRMh87aQIdwgxaRMh8SaQIdlg9DaRMh8UaQIdbg9EaRMh81aQIdag9FaRa8KaCcx2fg8JIdwg88N:th8ZaQId3g9GaRa8JIdlg89N:th83aQIdKg9Ha8JIdbg8:aRN:th80JbbbbhZaQIdCg9IJbbbbMh85aQIdzg9JJbbbbMhBaQIdxg9KJbbbbMh86dndnaaTmbaChAinJbbbba87agaAc8S2fgOIdygR:vaRJbbbb9BEhRa8RaAaa2cltfheaOIdaa87Na8ZMh8ZaOId3a87Na83Mh83aOIdKa87Na80Mh80aOIdCa87Na85Mh85aOIdza87NaBMhBaOIdxa87Na86Mh86aOIdwa87Na8SMh8SaOIdla87Na8UMh8UaOIdba87Na81Mh81aahOina8ZaecwfIdbg8VaecxfIdbg8YNaRN:th8Za83aeclfIdbg8Wa8YNaRN:th83a85a8Wa8VNaRN:th85a81aeIdbg8Xa8XNaRN:th81a80a8Xa8YNaRN:th80aBa8Xa8VNaRN:thBa86a8Xa8WNaRN:th86a8Sa8Va8VNaRN:th8Sa8Ua8Wa8WNaRN:th8UaeczfheaOcufgOmbkaXaAcdtfydbgAaC9hmbka8NTmba8NaCcltfgeIdxhTaeIdwhcaeIdlhJaeIdbhRxekJbbbbhTJbbbbhcJbbbbhJJbbbbhRkaBa81:vg8Wa80Na8Z:ta85aBa86a81:vg8VN:tg8Za8Ua86a8VN:tg8Y:vg8Xa8Va80Na83:tg8UN:th83acaRa8WN:taJaRa8VN:tg86a8XN:tg85a8SaBa8WN:ta8Za8XN:tgB:vg8S:mh8Za86a8Y:vgc:mhJdnJbbbbaRaRa81:vg9eN:ta86acN:ta85a8SN:tg86:la87J:983:g81NgR9ETmba8Za83NaJa8UNa9ea80NaT:tMMa86:vhZka81:laR9ETmba8Y:laR9ETmbaB:laR9ETmba9e:maZNa8W:ma8ZaZNa83aB:vMgBNa8V:maJaZNa8X:maBNa8Ua8Y:vMMg85Na80:ma81:vMMMh87aKaLfgeclfydbgOaeydbge9RhhaEaecitfhLJbbbbhRdnaOaeSg8MmbJbbbbhRaLheahhAina8Kaeclfydbcx2fgOIdwa88:tg8Va8VNaOIdba8::tg8Va8VNaOIdla89:tg8Va8VNMMg8Va8Kaeydbcx2fgOIdwa88:tg8Wa8WNaOIdba8::tg8Wa8WNaOIdla89:tg8Wa8WNMMg8WaRaRa8W9DEgRaRa8V9DEhRaecwfheaAcufgAmbkaR:rgRaRNhRkaBa88:tg8Va8VNa87a8::tg8Va8VNa85a89:tg8Va8VNMMaR9EmbaQId8KhZdna8Mmbina8KaLclfydbcx2fgeIdba8KaLydbcx2fgOIdbg8W:tgRa89aOIdlg8X:tg80NaeIdla8X:tg8Va8:a8W:tg86N:tg8YaRa85a8X:tg8SNa8Va87a8W:tg8UN:tg8XNa8Va88aOIdwg81:tg8ZNaeIdwa81:tg8Wa80N:tg80a8VaBa81:tg83Na8Wa8SN:tg8VNa8Wa86NaRa8ZN:tg81a8Wa8UNaRa83N:tgRNMMa8Ya8YNa80a80Na81a81NMMa8Xa8XNa8Va8VNaRaRNMMN:rJbbj8:N9FmdaLcwfhLahcufghmbkkJbbbbJbbjZan:vanJbbbb9BEgRaxaBNa9Ja87Na9FMg8Va8VMMaBNa9Da85Na9IaBNa9GMg8Va8VMMa85Na9Ea87Na9Ka85Na9HMg8Va8VMMa87NaZMMM:lNaRaxa88Na9Ja8:Na9FMg8Va8VMMa88Na9Da89Na9Ia88Na9GMg8Va8VMMa89Na9Ea8:Na9Ka89Na9HMg8Va8VMMa8:NaZMMM:lNJbb;aZNJ:983:g81M9Emba8JaBUdwa8Ja85Udla8Ja87UdbkaCcefgCal9hmbkdnaambcbhaxdkcbhQindna8AaQfRbbTmbaHaQcdtgefydbaQ9hmba5aQfhhaXaefh8Ja8KaQcx2fhAa8PaQaa2cdtfh8McbhEincuhCdnahRbbc99fcFeGce0mbaQhCa8JydbgeaQSmba8PaEcdtgOfhLa8MaOfIdbhRaQhCinaChOcuhCdnaLaeaa2cdtfIdbaR9CmbaOcuSmbaOhCagaec8S2fIdyagaOc8S2fIdy9ETmbaehCkaXaecdtfydbgeaQ9hmbkka8PaEcdtfhLa8RaEcltfhKaQheinaLaeaa2cdtfJbbbbJbbjZagaeaCaCcuSEgOc8S2fIdygR:vaRJbbbb9BEaKaOaa2cltfgOIdwaAIdwNaOIdbaAIdbNaOIdlaAIdlNMMaOIdxMNUdbaXaecdtfydbgeaQ9hmbkaEcefgEaa9hmbkkaQcefgQal9hmbxdkkaambcbhakaiavaoarawaaala8Ka8Pazasayasc1efa5a8Aaqz:hjjjbkdnamcjjjjlGTmbazmbaYTmbabhecbhLina5aeydbgAfRbbc3thQaecwfgXydbhHcjjjj94hCdna8EaAcdtgEfydbaeclfgKydbgOSmbcjjjj94cba8FaOcdtfydbaASEhCkaeaQaCVaAVBdba5aOfRbbc3thacjjjj94hCcjjjj94hQdna8EaOcdtfydbaHSmbcjjjj94cba8FaHcdtfydbaOSEhQkaKaaaQVaOVBdba5aHfRbbc3thOdna8EaHcdtfydbaASmbcjjjj94cba8FaEfydbaHSEhCkaXaOaCVaHVBdbaecxfheaLcifgLaY6mbkkdnazTmbaYTmbaYheinabazabydbcdtfydbBdbabclfhbaecufgembkkdnaPTmbaPa9paU:rNUdbkdnasyd;8egHTmbaHcdtasc:Ceffc98fheinaeydbcbyd;C:L:cjbH:bjjjbbaec98fheaHcufgHmbkkascj;sbf8KjjjjbaYk;Yieouabydlhvabydbclfcbaicdtz:xjjjbhoadci9UhrdnadTmbdnalTmbaehwadhDinaoalawydbcdtfydbcdtfgqaqydbcefBdbawclfhwaDcufgDmbxdkkaehwadhDinaoawydbcdtfgqaqydbcefBdbawclfhwaDcufgDmbkkdnaiTmbcbhDaohwinawydbhqawaDBdbawclfhwaqaDfhDaicufgimbkkdnadci6mbinaecwfydbhwaeclfydbhDaeydbhidnalTmbalawcdtfydbhwalaDcdtfydbhDalaicdtfydbhikavaoaicdtfgqydbcitfaDBdbavaqydbcitfawBdlaqaqydbcefBdbavaoaDcdtfgqydbcitfawBdbavaqydbcitfaiBdlaqaqydbcefBdbavaoawcdtfgwydbcitfaiBdbavawydbcitfaDBdlawawydbcefBdbaecxfhearcufgrmbkkabydbcbBdbk:todDue99aicd4aifhrcehwinawgDcethwaDar6mbkcuaDcdtgraDcFFFFi0Ecbyd;y:L:cjbHjjjjbbhwaoaoyd9GgqcefBd9GaoaqcdtfawBdbawcFearz:xjjjbhkdnaiTmbalcd4hlaDcufhxcbhminamhDdnavTmbavamcdtfydbhDkcbadaDal2cdtfgDydlgwawcjjjj94SEgwcH4aw7c:F:b:DD2cbaDydbgwawcjjjj94SEgwcH4aw7c;D;O:B8J27cbaDydwgDaDcjjjj94SEgDcH4aD7c:3F;N8N27axGhwamcdthPdndndnavTmbakawcdtfgrydbgDcuSmeadavaPfydbal2cdtfgsIdbhzcehqinaqhrdnadavaDcdtfydbal2cdtfgqIdbaz9CmbaqIdlasIdl9CmbaqIdwasIdw9BmlkarcefhqakawarfaxGgwcdtfgrydbgDcu9hmbxdkkakawcdtfgrydbgDcuSmbadamal2cdtfgsIdbhzcehqinaqhrdnadaDal2cdtfgqIdbaz9CmbaqIdlasIdl9CmbaqIdwasIdw9BmikarcefhqakawarfaxGgwcdtfgrydbgDcu9hmbkkaramBdbamhDkabaPfaDBdbamcefgmai9hmbkkakcbyd;C:L:cjbH:bjjjbbaoaoyd9GcufBd9GdnaeTmbaiTmbcbhDaehwinawaDBdbawclfhwaiaDcefgD9hmbkcbhDaehwindnaDabydbgrSmbawaearcdtfgrydbBdbaraDBdbkabclfhbawclfhwaiaDcefgD9hmbkkk;:odvuv998Jjjjjbca9Rgocbyd1:G:cjbBdKaocb8Pdj:G:cjb83izaocbydN:G:cjbBdwaocb8Pd:m:G:cjb83ibdnadTmbaicd4hrdnabmbdnalTmbcbhwinaealawcdtfydbar2cdtfhDcbhiinaoczfaifgqaDaifIdbgkaqIdbgxaxak9EEUdbaoaifgqakaqIdbgxaxak9DEUdbaiclfgicx9hmbkawcefgwad9hmbxikkarcdthwcbhDincbhiinaoczfaifgqaeaifIdbgkaqIdbgxaxak9EEUdbaoaifgqakaqIdbgxaxak9DEUdbaiclfgicx9hmbkaeawfheaDcefgDad9hmbxdkkdnalTmbcbhwinabawcx2fgiaealawcdtfydbar2cdtfgDIdbUdbaiaDIdlUdlaiaDIdwUdwcbhiinaoczfaifgqaDaifIdbgkaqIdbgxaxak9EEUdbaoaifgqakaqIdbgxaxak9DEUdbaiclfgicx9hmbkawcefgwad9hmbxdkkarcdthlcbhwaehDinabawcx2fgiaeawar2cdtfgqIdbUdbaiaqIdlUdlaiaqIdwUdwcbhiinaoczfaifgqaDaifIdbgkaqIdbgxaxak9EEUdbaoaifgqakaqIdbgxaxak9DEUdbaiclfgicx9hmbkaDalfhDawcefgwad9hmbkkJbbbbaoIdbaoIdzgx:tgkakJbbbb9DEgkaoIdlaoIdCgm:tgPaPak9DEgkaoIdwaoIdKgP:tgsasak9DEhsdnabTmbadTmbJbbbbJbbjZas:vasJbbbb9BEhkinabakabIdbax:tNUdbabclfgoakaoIdbam:tNUdbabcwfgoakaoIdbaP:tNUdbabcxfhbadcufgdmbkkdnavTmbavaPUdwavamUdlavaxUdbkask:WlewudnaeTmbcbhvabhoinaoavBdbaoclfhoaeavcefgv9hmbkkdnaiTmbcbhrinadarcdtfhwcbhDinalawaDcdtgvyd:G:G:cjbcdtfydbcdtfydbhodnalawavfydbcdtfydbgqabaqcdtfgkydbgvSmbinakabavgqcdtfgxydbgvBdbaxhkaqav9hmbkkdnaoabaocdtfgkydbgvSmbinakabavgocdtfgxydbgvBdbaxhkaoav9hmbkkdnaqaoSmbabaqaoaqao0Ecdtfaqaoaqao6EBdbkaDcefgDci9hmbkarcifgrai6mbkkdnaembcbskcbhxindnalaxcdtgvfydbax9hmbaxhodnaxabavfgDydbgvSmbaDhqinaqabavgocdtfgkydbgvBdbakhqaoav9hmbkkaDaoBdbkaxcefgxae9hmbkcbhkabhvcbhoindndnaoalydbgq9hmbdnaoavydbgq9hmbavakBdbakcefhkxdkavabaqcdtfydbBdbxekavabaqcdtfydbBdbkalclfhlavclfhvaeaocefgo9hmbkakk;jiilud99euabcbaecltz:xjjjbhvdnalTmbadhoaihralhwinarcwfIdbhDarclfIdbhqavaoydbcltfgkarIdbakIdbMUdbakaqakIdlMUdlakaDakIdwMUdwakakIdxJbbjZMUdxaoclfhoarcxfhrawcufgwmbkkdnaeTmbavhkaehrinakcxfgoIdbhDaocbBdbakakIdbJbbbbJbbjZaD:vaDJbbbb9BEgDNUdbakclfgoaDaoIdbNUdbakcwfgoaDaoIdbNUdbakczfhkarcufgrmbkkdnalTmbinavadydbcltfgkaicwfIdbakIdw:tgDaDNaiIdbakIdb:tgDaDNaiclfIdbakIdl:tgDaDNMMgDakIdxgqaqaD9DEUdxadclfhdaicxfhialcufglmbkkdnaeTmbavcxfhkinabakIdbUdbakczfhkabclfhbaecufgembkkk:moerudnaoTmbaecd4hzdnavTmbaicd4hHavcdthOcbhAindnaPaAfRbbTmbaAhednaDTmbaDaAcdtfydbhekdnasTmbasaefRbbceGmekdnamaAfRbbcvSmbabaeaz2cdtfgiaraAcx2fgCIdbakNaxIdbMUdbaiaCIdlakNaxIdlMUdlaiaCIdwakNaxIdwMUdwkadaeaH2cdtfhXaqheawhiavhCinaXaeydbcdtgQfaiIdbalaQfIdb:vUdbaeclfheaiclfhiaCcufgCmbkkawaOfhwaAcefgAao9hmbxdkkdnasmbcbheaDhiindnaPaefRbbTmbaehCdnaDTmbaiydbhCkamaefRbbcvSmbabaCaz2cdtfgCarIdbakNaxIdbMUdbaCarclfIdbakNaxIdlMUdlaCarcwfIdbakNaxIdwMUdwkaiclfhiarcxfhraoaecefge9hmbxdkkdnaDTmbindnaPRbbTmbasaDydbgefRbbceGmbamRbbcvSmbabaeaz2cdtfgearIdbakNaxIdbMUdbaearclfIdbakNaxIdlMUdlaearcwfIdbakNaxIdwMUdwkaPcefhPaDclfhDamcefhmarcxfhraocufgombxdkkazcdthicbheindnaPaefRbbTmbasaefRbbceGmbamaefRbbcvSmbabarIdbakNaxIdbMUdbabclfarclfIdbakNaxIdlMUdbabcwfarcwfIdbakNaxIdwMUdbkarcxfhrabaifhbaoaecefge9hmbkkk8MbabaeadaialavcbcbcbcbcbaoarawaDz:bjjjbk8MbabaeadaialavaoarawaDaqakaxamaPz:bjjjbkRbababaeadaialavaoarawaDaqakaxcjjjjdVamz:bjjjbk:vgoque99due99duq998Jjjjjbc;Wb9Rgq8Kjjjjbcbhkaqcxfcbc;Kbz:xjjjb8Aaqcualcx2alc;v:Q;v:Qe0Ecbyd;y:L:cjbHjjjjbbgxBdxaqceBd2axaialavcbcbz:ejjjb8AaqcualcdtalcFFFFi0Egmcbyd;y:L:cjbHjjjjbbgiBdzaqcdBd2dndnJFF959eJbbjZawJbbjZawJbbjZ9DE:vawJ9VO:d869DEgw:lJbbb9p9DTmbaw:OhPxekcjjjj94hPkadci9Uhsarco9UhzdndnaombaPcd9imekdnalTmbaPcuf:YhwdnaoTmbcbhvaihHaxhOindndnaoavfRbbceGTmbavcjjjjlVhAxekdndnaOclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhAxekcjjjj94hAkaAcqthAdndnaOcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaAaXVhAdndnaOIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaAaXcCtVhAkaHaABdbaHclfhHaOcxfhOalavcefgv9hmbxdkkaxhvaihOalhHindndnavIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhAxekcjjjj94hAkaAcCthAdndnavclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaXcqtaAVhAdndnavcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaOaAaXVBdbavcxfhvaOclfhOaHcufgHmbkkadTmbcbhkaehvcbhOinakaiavclfydbcdtfydbgHaiavcwfydbcdtfydbgA9haiavydbcdtfydbgXaH9haXaA9hGGfhkavcxfhvaOcifgOad6mbkkarci9UhQdndnaz:Z:rJbbbZMgw:lJbbb9p9DTmbaw:Ohvxekcjjjj94hvkaQ:ZhLcbhKc:bwhzdninakaQ9pmeazaP9Rcd9imeavazcufgOavaO9iEaPcefavaP9kEhYdnalTmbaYcuf:YhwdnaoTmbcbhOaihHaxhvindndnaoaOfRbbceGTmbaOcjjjjlVhAxekdndnavclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhAxekcjjjj94hAkaAcqthAdndnavcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaAaXVhAdndnavIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaAaXcCtVhAkaHaABdbaHclfhHavcxfhvalaOcefgO9hmbxdkkaxhvaihOalhHindndnavIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhAxekcjjjj94hAkaAcCthAdndnavclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaXcqtaAVhAdndnavcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaOaAaXVBdbavcxfhvaOclfhOaHcufgHmbkkcbhOdnadTmbaehvcbhHinaOaiavclfydbcdtfydbgAaiavcwfydbcdtfydbgX9haiavydbcdtfydbgraA9haraX9hGGfhOavcxfhvaHcifgHad6mbkkdnas:ZgCaL:taY:Ygwaz:Y:tg8ANak:ZgEaO:Zg3:tNaEaL:tawaP:Y:tg5Na3aC:tNMg8EJbbbb9BmbaCaE:ta5a8Aa3aL:tNNNa8E:vawMhwkdndnaOaQ0mbaOhkaYhPxekaOhsaYhzkdndnaKcl0mbdnawJbbbZMgw:lJbbb9p9DTmbaw:Ohvxdkcjjjj94hvxekaPazfcd9ThvkaKcefgKcs9hmbkkdndndnakmbJbbjZhwcbhOcdhvaDmexdkalcd4alfhHcehOinaOgvcethOavaH6mbkaqcuavcdtavcFFFFi0Ecbyd;y:L:cjbHjjjjbbgYBdCaqciBd2aqamcbyd;y:L:cjbHjjjjbbgzBdKaqclBd2dnalTmbaPcuf:YhwdnaoTmbcbhOaihAaxhHindndnaoaOfRbbceGTmbaOcjjjjlVhXxekdndnaHclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaXcqthXdndnaHcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:Ohrxekcjjjj94hrkaXarVhXdndnaHIdbawNJbbbZMgC:lJbbb9p9DTmbaC:Ohrxekcjjjj94hrkaXarcCtVhXkaAaXBdbaAclfhAaHcxfhHalaOcefgO9hmbxdkkaxhOaihHalhAindndnaOIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaXcCthXdndnaOclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:Ohrxekcjjjj94hrkarcqtaXVhXdndnaOcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:Ohrxekcjjjj94hrkaHaXarVBdbaOcxfhOaHclfhHaAcufgAmbkkaqcuaYavazaialz:mjjjbgXc8S2gvaXc;D;O;f8U0Ecbyd;y:L:cjbHjjjjbbgiBd3aqcvBd2aicbavz:xjjjbhOdnadTmbcbhraehiinaxaiclfydbgocx2fgvIdbaxaiydbgPcx2fgHIdbg3:tgCaxaicwfydbgYcx2fgAIdlaHIdlg8A:tgwNavIdla8A:tgEaAIdba3:tg8EN:tgLaLNaEaAIdwaHIdwg5:tg8FNavIdwa5:tgEawN:tgwawNaEa8ENaCa8FN:tgCaCNMMg8E:rhEJbbnnJbbjZazaPcdtfydbgvazaocdtfydbgASavazaYcdtfydbgoSGgHEh8Fdna8EJbbbb9ETmbaLaE:vhLaCaE:vhCawaE:vhwkaOavc8S2fgvavIdbawa8FaE:rNgEawNNg8FMUdbavaCaEaCNgaNghavIdlMUdlavaLaEaLNg8ENggavIdwMUdwavawaaNgaavIdxMUdxava8EawNg8JavIdzMUdzavaCa8ENg8EavIdCMUdCavawaEaLa5Nawa3Na8AaCNMM:mg8ANg3NgwavIdKMUdKavaCa3NgCavId3MUd3avaLa3NgLavIdaMUdaava3a8ANg3avId8KMUd8KavaEavIdyMUdydnaHmbaOaAc8S2fgva8FavIdbMUdbavahavIdlMUdlavagavIdwMUdwavaaavIdxMUdxava8JavIdzMUdzava8EavIdCMUdCavawavIdKMUdKavaCavId3MUd3avaLavIdaMUdaava3avId8KMUd8KavaEavIdyMUdyaOaoc8S2fgva8FavIdbMUdbavahavIdlMUdlavagavIdwMUdwavaaavIdxMUdxava8JavIdzMUdzava8EavIdCMUdCavawavIdKMUdKavaCavId3MUd3avaLavIdaMUdaava3avId8KMUd8KavaEavIdyMUdykaicxfhiarcifgrad6mbkkcbhAaqcuaXcdtgvaXcFFFFi0Egicbyd;y:L:cjbHjjjjbbgHBdaaqcoBd2aqaicbyd;y:L:cjbHjjjjbbgiBd8KaqcrBd2aHcFeavz:xjjjbhPdnalTmbazhHinJbbbbJbbjZaOaHydbgrc8S2fgvIdygw:vawJbbbb9BEavIdwaxcwfIdbgwNavIdzaxIdbgCNavIdaMgLaLMMawNavIdlaxclfIdbgLNavIdCawNavId3MgwawMMaLNavIdbaCNavIdxaLNavIdKMgwawMMaCNavId8KMMM:lNhwdndnaParcdtgvfgrydbcuSmbaiavfIdbaw9ETmekaraABdbaiavfawUdbkaHclfhHaxcxfhxalaAcefgA9hmbkkdndnaXmbJbbbbhwxekJbbbbhwinaiIdbgCawawaC9DEhwaiclfhiaXcufgXmbkaw:rhwkakcd4akfhOcehiinaigvcethiavaO6mbkcbhOaqcuavcdtgiavcFFFFi0Ecbyd;y:L:cjbHjjjjbbgHBdyaHcFeaiz:xjjjbhXdnadTmbavcufhrcbhkcbhxindnazaeaxcdtfgvydbcdtfydbgiazavclfydbcdtfydbgOSmbaiazavcwfydbcdtfydbgvSmbaOavSmbaPavcdtfydbhAdndnaPaOcdtfydbgvaPaicdtfydbgi9pmbavaA9pmbaAhlaihoavhAxekdnaAai9pmbaAav9pmbaihlavhoxekavhlaAhoaihAkabakcx2fgvaABdbavcwfaoBdbavclfalBdbdnaXaoc:3F;N8N2alc:F:b:DD27aAc;D;O:B8J27arGgOcdtfgvydbgicuSmbcehHinaHhvdnabaicx2fgiydbaA9hmbaiydlal9hmbaiydwaoSmikavcefhHaXaOavfarGgOcdtfgvydbgicu9hmbkkavakBdbakcefhkkaxcifgxad6mbkakci2hOkcwhvaDTmekaDawUdbkavcdthvaqcxfc98fhiinaiavfydbcbyd;C:L:cjbH:bjjjbbavc98fgvmbkaqc;Wbf8KjjjjbaOk:0iewuabcFeaecdtz:xjjjbhbdnalmbcbskaecufhvdndnaiTmbcbhocbhrindndndnabaiarcdtgwfydbgDcm4aD7c:v;t;h;Ev2gecs4ae7avGgqcdtfgkydbgxcuSmbceheinaiaxcdtgxfydbaDSmdaqaefhxaecefheabaxavGgqcdtfgkydbgxcu9hmbkkakarBdbaoheaocefhoxekadaxfydbhekadawfaeBdbarcefgral9hmbxdkkcbhocbhDindnabaDcm4aD7c:v;t;h;Ev2gecs4ae7avGgqcdtfgkydbgxcuSmbaxaDSmbceheinabaqaefavGgqcdtfgkydbgxcuSmeaecefheaxaD9hmbkkdndnaxcu9hmbakaDBdbaoheaocefhoxekadaxcdtfydbhekadaDcdtfaeBdbaDcefgDal9hmbkkaok:3ldrue9:8Jjjjjbc;Wb9Rgr8Kjjjjbcbhwarcxfcbc;Kbz:xjjjb8AdnabaeSmbabaeadcdtz:wjjjb8AkarcualcdtalcFFFFi0EgDcbyd;y:L:cjbHjjjjbbgqBdxarceBd2aqcbaialavcbarcxfz:djjjbcualcx2alc;v:Q;v:Qe0Ecbyd;y:L:cjbHjjjjbbhkarcxfaryd2gxcdtfakBdbaraxcefgmBd2akaialavcbcbz:ejjjb8AarcxfamcdtfaDcbyd;y:L:cjbHjjjjbbgiBdbaraxcdfgvBd2arcxfavcdtfcuaialaeadaqz:fjjjbgecltaecjjjjiGEcbyd;y:L:cjbHjjjjbbgqBdbaqaeaiakalz:gjjjbaxcifhkdnadTmbaoaoNhocbhwabhlcbheindnaqaialydbgvcdtfydbcdtfIdbao9ETmbalclf8PdbhPabawcdtfgDavBdbaDclfaP83dbawcifhwkalcxfhlaecifgead6mbkkdnakTmbaxcdtarcxffcwfhlinalydbcbyd;C:L:cjbH:bjjjbbalc98fhlakcufgkmbkkarc;Wbf8Kjjjjbawk;lOoDud99oue99vuv998Jjjjjbc;Wb9Rgw8KjjjjbdndnarmbcbhDxekawcxfcbc;Kbz:xjjjb8Aawcuadcx2adc;v:Q;v:Qe0Ecbyd;y:L:cjbHjjjjbbgqBdxawceBd2aqaeadaicbcbz:ejjjb8AawcuadcdtadcFFFFi0Egkcbyd;y:L:cjbHjjjjbbgxBdzawcdBd2adcd4adfhecehiinaigmcethiamae6mbkcbhPawcuamcdtgsamcFFFFi0Ecbyd;y:L:cjbHjjjjbbgzBdCawciBd2dndnar:ZgH:rJbbbZMgO:lJbbb9p9DTmbaO:Ohixekcjjjj94hikamcufhAc:bwhCcbhXadhQcbhLinaiaCcufgeaiae9iEaPcefaiaP9kEhDdndnadTmbaDcuf:YhOaqhiaxheadhKindndnaiIdbaONJbbbZMgY:lJbbb9p9DTmbaY:Oh8Axekcjjjj94h8Aka8AcCth8AdndnaiclfIdbaONJbbbZMgY:lJbbb9p9DTmbaY:OhExekcjjjj94hEkaEcqta8AVh8AdndnaicwfIdbaONJbbbZMgY:lJbbb9p9DTmbaY:OhExekcjjjj94hEkaea8AaEVBdbaicxfhiaeclfheaKcufgKmbkazcFeasz:xjjjbh3cbh5cbh8Eindna3axa8Ecdtfydbg8Acm4a8A7c:v;t;h;Ev2gics4ai7aAGgKcdtfgEydbgecuSmbaea8ASmbcehiina3aKaifaAGgKcdtfgEydbgecuSmeaicefhiaea8A9hmbkkaEa8ABdba5aecuSfh5a8Ecefg8Ead9hmbxdkkazcFeasz:xjjjb8Acbh5kdnaQ:ZgYaH:taD:YgOaC:Y:tg8FNaX:Zgaa5:Zgh:tNaaaH:taOaP:Y:tggNahaY:tNMg8JJbbbb9BmbaYaa:taga8FahaH:tNNNa8J:vaOMhOkaPaDa5ar0geEhPaXa5aeEhXdna5arSmbaDaCaeEgCaP9Rcd9imbdndnaLcl0mbdnaOJbbbZMgO:lJbbb9p9DTmbaO:Ohixdkcjjjj94hixekaPaCfcd9Thika5aQaeEhQaLcefgLcs9hmekkdndnaXmbcihicbhDxekawakcbyd;y:L:cjbHjjjjbbg8ABdKawclBd2aPcuf:YhYdnadTmbaqhiaxheadhKindndnaiIdbaYNJbbbZMgO:lJbbb9p9DTmbaO:OhExekcjjjj94hEkaEcCthEdndnaiclfIdbaYNJbbbZMgO:lJbbb9p9DTmbaO:Oh3xekcjjjj94h3ka3cqtaEVhEdndnaicwfIdbaYNJbbbZMgO:lJbbb9p9DTmbaO:Oh3xekcjjjj94h3kaeaEa3VBdbaicxfhiaeclfheaKcufgKmbkkawcuazama8Aaxadz:mjjjbgDc32giaDc;j:KM;jb0Ecbyd;y:L:cjbHjjjjbbgeBd3awcvBd2aecbaiz:xjjjbh3avcd4hxdnadTmbdnalTmbaxcdth8Ea8AhEaqhealhKadhAina3aEydbc32fgiaeIdbaiIdbMUdbaiaeclfIdbaiIdlMUdlaiaecwfIdbaiIdwMUdwaiaKIdbaiIdxMUdxaiaKclfIdbaiIdzMUdzaiaKcwfIdbaiIdCMUdCaiaiIdKJbbjZMUdKaEclfhEaecxfheaKa8EfhKaAcufgAmbxdkka8AhKaqheadhEina3aKydbc32fgiaeIdbaiIdbMUdbaiaeclfIdbaiIdlMUdlaiaecwfIdbaiIdwMUdwaiaiIdxJbbbbMUdxaiaiIdzJbbbbMUdzaiaiIdCJbbbbMUdCaiaiIdKJbbjZMUdKaKclfhKaecxfheaEcufgEmbkkdnaDTmba3hiaDheinaiaiIdbJbbbbJbbjZaicKfIdbgO:vaOJbbbb9BEgONUdbaiclfgKaOaKIdbNUdbaicwfgKaOaKIdbNUdbaicxfgKaOaKIdbNUdbaiczfgKaOaKIdbNUdbaicCfgKaOaKIdbNUdbaic3fhiaecufgembkkcbhEawcuaDcdtgCaDcFFFFi0Egicbyd;y:L:cjbHjjjjbbgeBdaawcoBd2awaicbyd;y:L:cjbHjjjjbbg8EBd8KaecFeaCz:xjjjbh5dnadTmbaoJbbjZJbbjZaY:vaPceSENgOaONhYaxcdthxalheinaYaecN:H:cjbalEgKIdwa3a8AydbgAc32fgiIdC:tgOaONaKIdbaiIdx:tgOaONaKIdlaiIdz:tgOaONMMNaqcwfIdbaiIdw:tgOaONaqIdbaiIdb:tgOaONaqclfIdbaiIdl:tgOaONMMMhOdndna5aAcdtgifgKydbcuSmba8EaifIdbaO9ETmekaKaEBdba8EaifaOUdbka8Aclfh8AaqcxfhqaeaxfheadaEcefgE9hmbkkaba5aCz:wjjjb8Acrhikaicdthiawcxfc98fheinaeaifydbcbyd;C:L:cjbH:bjjjbbaic98fgimbkkawc;Wbf8KjjjjbaDk:Pdidui99ducbhi8Jjjjjbca9Rglcbyd1:G:cjbBdKalcb8Pdj:G:cjb83izalcbydN:G:cjbBdwalcb8Pd:m:G:cjb83ibdndnaembJbbjFhvJbbjFhoJbbjFhrxekadcd4cdthwincbhdinalczfadfgDabadfIdbgvaDIdbgoaoav9EEUdbaladfgDavaDIdbgoaoav9DEUdbadclfgdcx9hmbkabawfhbaicefgiae9hmbkalIdwalIdK:thralIdlalIdC:thoalIdbalIdz:thvkJbbbbavavJbbbb9DEgvaoaoav9DEgvararav9DEk:H8Modui99lud99Aus998Jjjjjbcji9RgD8KjjjjbcbhqaDcxfcbc;Kbz:xjjjb8AaDcbBdwaD9cb83ibaDcbyd;i:L:cjbBd1eaDcb8Pd;a:L:cjb83ijeaDcbyd;u:L:cjbBd94aDcb8Pd;m:L:cjb83i9WdndnavmbJbbjFhkJbbjFhxJbbjFhmxekaocd4cdthPalhsincbhzinaDcjefazfgHasazfIdbgkaHIdbgxaxak9EEUdbaDc;WbfazfgHakaHIdbgxaxak9DEUdbazclfgzcx9hmbkasaPfhsaqcefgqav9hmbkaDId94aDId1e:thmaDIdtaDId:ee:thxaDId9WaDIdje:thkkJbbbbhOdnar:YgAJq;x8J88MaA:vJbbbbakakJbbbb9DEgkaxaxak9DEgkamamak9DENgxJbbbb9Bmbarc9:f:Yax:vhOkaDcCfhCaDcxfcxfhXcbhzinaDazfaDcjefazfIdbgkaxaDc;WbfazfIdbak:t:tJbbb:;NMUdbazclfgzcx9hmbkcbhQaDarar2gLar2gzcbyd;y:L:cjbHjjjjbbgHBdxaDceBd2aHcbazz:xjjjbgKcbcbadaialaoaraOaDawz:rjjjbcdhYaDcuaLcdtaLcFFFFi0Eg8Acbyd;y:L:cjbHjjjjbbgEBdzaDcdBd2aDcjefcbarz:xjjjb8Acbh3dnaLTmbdnarcb9kmbaKhzaEhHaLhsincbh3aHcbcuazaDcjefarz:AjjjbEBdbazarfhzaHclfhHascufgsmbxdkkaKhPcbh3cbhvindndnaKavar2faDcjefarz:AjjjbTmbcbhHaPhzarhsinazaHazRbbgqfgHcbaqE86bbazcefhzascufgsmbkaEavcdtfa3BdbaHa3fh3xekaEavcdtfcuBdbkaParfhPavcefgvaL9hmbkkdnabTmbaDcua3cotgza3cFFF8F0Ecbyd;y:L:cjbHjjjjbbgQBdCcihYaDciBd2aQcbazz:xjjjb8AaXhCkdnawceGmbaCa8Acbyd;y:L:cjbHjjjjbbg5BdbaDaYcefgzBd2aDcxfazcdtfaLcbyd;y:L:cjbHjjjjbbgzBdbaDaYcdfgYBd2azcbaLz:xjjjbh8EarcufhXdnarci9imbarc9:fhCararcef2aKfcefh8Aceh8Fina8Far2hPa8AhvcehqindnaEaqaPfcdtfydbcuSmbavhzaChHinazazRbbgscuasE86bbazcefhzaHcufgHmbkkavarfhvaqcefgqaX9hmbka8AaLfh8Aa8Fcefg8FaX9hmbkkarce9imbcbh8Acbhqcbhvina8EaqfhscbhzindnasazfgHRbbmbaHce86bba5a8AcdtfaqazfBdba8Acefh8Akarazcefgz9hmbkaqarfhqavcefgvar9hmbka8ATmbaKcefhaaKc9:fhharc9:fhgarci9ih8Jina8Ea5a8Acufg8Acdtfydbgvfcb86bbavar2hPdna8JmbaEavcdtfydbcuSmbaKaPfhHaghqindnaHcefgzRbbgscFe9hmbaHRbbmbcbhskazas86bbazhHaqcufgqmbkaharavcef2fhzaXhsindnazRbbgHcFe9hmbazcefRbbmbcbhHkazaH86bbazcufhzascufgsce9kmbkkaaaPfh8Kavavar9Ug8Lar29Rh8FcbhCindnaCceScuaCEa8Ffgzce9imbazaX9ombcuaCciSaCcdSEa8LfgHce9imbaHaX9ombaEaHar2azfg8McdtfydbcuSmba8Jmbaaa8Mar2fhzcbhqa8KhsaghvinazazRbbgHcbaHaHcFeSEasRbbEgP86bbascefhsazcefhzaPaH7aqVhqavcufgvmbkaqcFeGTmba8Ea8MfgzRbbmbazce86bba5a8Acdtfa8MBdba8Acefh8AkaCcefgCcl9hmbka8AmbkkdnaQTmbaKaEaQadaialaoaraOaDawz:rjjjba3TmbJbbjZaO:vhkawcjjjjlGhPdnawcdGTmbJbbnnaOaON:vh8NakJbbbZNhyaQhzinazczfgsIdbg8PazcCfIdbgx:vhmazcxfgqIdbgIax:vhAazcwfgvIdbg8Rax:vh8SakazydbgHcFrG:ZNhRakaHcq4cFrG:ZNh8UakaHcC4cFrG:ZNh8VdnaxJ:p;c;188Ng8WazcKfIdbMg8X:laxJ:983:g81Ngx9ETmba8Wazc3fIdbMazc8KfIdbg8Ya8Ya8X:vg8YN:tg8Z:lax9ETmba8WazcafIdbMazcyfIdbg8Wa8Wa8X:vg80N:tazc8SfIdba8Wa8YN:tg8Wa8Wa8Z:vg8WN:tg81:lax9ETmba8PJ:p;c;188NazcUfIdb:ta80a8RJ:p;c;188Nazc8WfIdb:tg8PN:ta8WaIJ:p;c;188Nazc80fIdb:ta8Ya8PN:tgIN:ta81:vgxam:tg8Ra8RNa8Pa8X:va8YaIa8Z:va8WaxN:tg8XN:ta80axN:tg8Wa8S:tg8Ya8YNa8XaA:tg8Ya8YNMMa8N9DTmbaxaRaxaR9EEgxakaRMgmaxam9DEhma8Xa8Ua8Xa8U9EEgxaka8UMgAaxaA9DEhAa8Wa8Va8Wa8V9EEgxaka8VMg8Saxa8S9DEh8SkdnaPTmbayaRMhmaya8UMhAaya8VMh8SkasamUdbaqaAUdbava8SUdbazc;abfhza3cufg3mbxdkkdnaPTmbakJbbbZNhxaQhzinazczfaxakazydbgHcFrG:ZNMUdbazcxfaxakaHcq4cFrG:ZNMUdbazcwfaxakaHcC4cFrG:ZNMUdbazc;abfhza3cufg3mbxdkkaQcCfhzinazc98fgHaHIdbazIdbgk:vUdbazc94fgHaHIdbak:vUdbazctfgHaHIdbak:vUdbazc;abfhza3cufg3mbkkcbhsdndnarcd9imbarcufh3aEarcdtfhadnabmbaKcefg8Mararcefgz2fh8JaKazfhba8MaLfh8Ecbhscbh8Kina8Kar2h8La8Mheabh8Aa8Eh8Fa8Jh5cbhXindnaEaXa8LfgqcdtgzfgHclfydbaHydbGaaazfgzydbGazclfydbGcuSmbclcbaKaqar2fgzarfRbbEazRbbcb9hVczcbazaLfgzRbbEVc;abcbazarfRbbEVhPaehza8AhHa8Fhqa5hva3hQindnaPclcbaHRbbEazRbbcb9hVczcbaqRbbEVc;abcbavRbbEVgPcetVgCTmbaCcFeSmbasaCRb;W;p:cjbfhskazcefhzaHcefhHaqcefhqavcefhvaQcufgQmbkkaearfhea8Aarfh8Aa8Farfh8Fa5arfh5aXcefgXa39hmbka8MaLfh8MabaLfhba8EaLfh8Ea8JaLfh8Ja8Kcefg8Ka39hmbxdkkJbbjZaO:vgkakJk;x8J88NNh8RawcdGh8EaDIdwhkaDIdlhxaDIdbhmcbhscbhPinaPar2h8KcbhvindnaEava8KfgqcdtgzfgHclfydbaHydbGaaazfgzydbGazclfydbGcuSmbcbh8AclcbaKaqar2fgYarfRbbEaYRbbcb9hVczcbaYaLfg8JRbbEVc;abcba8JarfRbbEVh8Lindna8LclcbaYa8Ag8Mcefg8AfgzarfRbbEazRbbcb9hVczcba8Ja8AfgzRbbEVc;abcbazarfRbbEVg8LcetVgCTmbaCcFeSmbcbhqdndndnaCRb;W;n:cjbcufPdebdka8ETmeaCcC2gz8Ve;W:L:cjbcltaz8Ve;Y:L:cjbcsGVh8FaKa8Mfh5cxhzaDcjefhHinaHaQaEa8Faz4gqce4ceGavfaqcd4ceGaPfar2fgXcdtfydbcotfa5aqceGfaXar2fRbbcotfcnfBdbaHclfhHazc98fgzc989hmbkaDydjegzIdyaDyd:megHIdyMaDyd:eegqIdyaDyd1egXIdyMMg8XaqIdwaXIdwMJbbbZNgANazIdUaHIdUMaqIdUaXIdUMMg8WMg8Sa8SMazIdaaHIdaMaqIdaaXIdaMMg8YaqIdzaXIdzMJbbbZNg8SNMa8SNazId8SaHId8SMaqId8SaXId8SMMgRa8SNazId80aHId80MaqId80aXId80MMg8UMg8Sa8SMazId3aHId3MaqId3aXId3MMg8VaqIdxaXIdxMJbbbZNg8SNMa8SNazId8KaHId8KMaqId8KaXId8KMMg8Za8SNazId8WaHId8WMaqId8WaXId8WMMg80Mg8Sa8SMazIdKaHIdKMaqIdKaXIdKMMgyaANMaANazId88aHId88MaqId88aXId88MMg8PMMM:lgIa8RazIdCaHIdCMaqIdCaXIdCMMN9Ea8XazIdwaHIdwMJbbbZNgANa8WMg8Sa8SMa8YazIdzaHIdzMJbbbZNg8SNMa8SNaRa8SNa8UMg8Sa8SMa8VazIdxaHIdxMJbbbZNg8SNMa8SNa8Za8SNa80Mg8Sa8SMayaANMaANa8PMMM:laIJ;d;1UZN9DGhqxekaKa8Mfh8FcbhzcrhHindnaCaz4ceGTmba8FazceGfazce4ceGavfazcd4aPfar2fgqar2fRbbgXcFeSmbaQaEaqcdtfydbcotfaXcotfc9efRbbaH4ceGTmbcbhqxdkaHcufhHcehqazcefgzcw9hmbkkaCcC2aqcq2fgH8Ve;W:L:cjbgzTmbaHc;Y:L:cjbfhqaKa8MfhCabasc8K2fhHindnasae9pmbaHaQaEazcD4ceGavfazcq4ceGaPfar2fgXcdtfydbcotfaCazcw4ceGfaXar2fRbbcotfgXc9ifIdbamMUdbaHclfaXc9mfIdbaxMUdbaHcwfaXc9qfIdbakMUdbaHcxfamaQaEazcv4ceGavfazco4ceGaPfar2fgXcdtfydbcotfaCazcl4ceGfaXar2fRbbcotfgXc9ifIdbMUdbaHczfaxaXc9mfIdbMUdbaHcCfakaXc9qfIdbMUdbaHcKfamaQaEazce4ceGavfazcd4ceGaPfar2fgXcdtfydbcotfaCazceGfaXar2fRbbcotfgzc9ifIdbMUdbaHc3faxazc9mfIdbMUdbaHcafakazc9qfIdbMUdbkaHc8KfhHascefhsaq8Vebhzaqcdfhqazmbkka8Aa39hmbkkavcefgva39hmbkaPcefgPa39hmbkaDyd2gYTmekaYcdtaDcxffc98fhzinazydbcbyd;C:L:cjbH:bjjjbbazc98fhzaYcufgYmbkkaDcjif8Kjjjjbask;Kxmiue99due99euz99eui99eud99dud99oudnalTmbaocd4hkaqcdGhxarc99fhqarcethmawawMhPcbhsindndnawavaiascdtfgoclfydbak2cdtfgzIdwgHavaoydbak2cdtfgOIdwgA:tgCaCNazIdbgXaOIdbgQ:tgLaLNazIdlgKaOIdlgY:tg8Aa8ANMMgEavaocwfydbak2cdtfgoIdwg3aA:tg5a5NaoIdbg8EaQ:tg8Fa8FNaoIdlgaaY:tghahNMMggaEag9EEgEa3aH:tgHaHNa8EaX:tgHaHNaaaK:tgHaHNMMgHaEaH9EE:rNgHaHMgH:lJbbb9p9DTmbaH:Ohoxekcjjjj94hokdnaLahNa8Aa8FN:tgHaHNa8Aa5NaCahN:tgXaXNaCa8FNaLa5N:tgKaKNMMg3Jbbbb9BmbJbbjZhEdnaoceaoce9kEgoamaoam9iEg8Jcd9imbJbbjZa8J:Z:vhEkarcb9imbaAaDIdw:th8KaYaDIdl:th8LaQaDIdb:th8Ma8Jcba8Jcb9kEh8NdnadTmbaHJbbjZa3:rgA:vgQNg3aAa8Jcefa8Jcdf2:Y:vgANh8EaKaQNgKaANhyaXaQNgXaXaANNh8PcbhIina8Jcba8Jcb9kEcefh8RaEaI:ZNgQaCNa8KMhgaQa8ANa8LMh8SaQaLNa8MMhRcbhzindndnaPaEaz:ZNgQahNa8SMgYNgH:lJbbb9p9DTmbaH:OhOxekcjjjj94hOkaOce91goaqaoaq6Eh8UdndnaPaQa5NagMgHNga:lJbbb9p9DTmbaa:Oh8Vxekcjjjj94h8Vka8Ua8Vce91goaqaoaq6Eg8Wcefar2fcefgoar2h8XdndnaPaQa8FNaRMgQNga:lJbbb9p9DTmbaa:Oh8Yxekcjjjj94h8Ykadaeaocdtfydbcotfaba8Yce91goaqaoaq6Eg8Zfa8XfcefRbbcotfgocnfa8Ucqta8ZcCtVa8WVBdbaoc9efg8Ua8URbbcea8YceGaOcetcdGVa8VcdtclGVtV86bbaoc9ifgOaQaANaOIdbMUdbaoc9mfgOaYaANaOIdbMUdbaoc9qfgOaHaANaOIdbMUdbaoc9ufgOaAaOIdbMUdbdnaxTmbaoc9yfgOa8PaOIdbMUdbaoc9CfgOaKayNaOIdbMUdbaoc9GfgOa3a8ENaOIdbMUdbaoc9KfgOaXayNaOIdbMUdbaoc9OfgOaXa8ENaOIdbMUdbaoc2fgOaKa8ENaOIdbMUdbaoc9WfgOaXaAa3aHNaXaQNaKaYNMMgY:mNgQNaOIdbMUdbaoctfgOaKaQNaOIdbMUdbaoc94fgOa3aQNaOIdbMUdbaoc98fgoaoIdbaYaQN:tUdbka8Razcefgz9hmbka8Jcufh8JaIa8NShoaIcefhIaoTmbxdkkcbh8Vina8Jcba8Jcb9kEcefh8UaEa8V:ZNgAaCNa8KMhYaAa8ANa8LMhHaAaLNa8MMhXcbhoindndnaPaEao:ZNgAahNaHMNgQ:lJbbb9p9DTmbaQ:Ohzxekcjjjj94hzkazce91gzaqazaq6EhzdndnaPaAa5NaYMNgQ:lJbbb9p9DTmbaQ:OhOxekcjjjj94hOkazaOce91gOaqaOaq6Ecefar2fcefar2hzdndnaPaAa8FNaXMNgA:lJbbb9p9DTmbaA:OhOxekcjjjj94hOkabaOce91gOaqaOaq6Efazfcefce86bba8Uaocefgo9hmbka8Jcufh8Ja8Va8NShoa8Vcefh8VaoTmbkkascifgsal6mbkkk:Nvezu8Jjjjjbcjd9Rgb8Kjjjjbcbheabcbcjdz:xjjjbhdc:W:H:cjbhbinabRbbgicC2glabcqf8Veb87e;4:L:cjbalabcdfgv8Peb83e;W:L:cjbaiabcefRbb86b;W;n:cjbadaifce86bbalavabcxfceaetc:F:d;avGEgi8Peb83e;6:L:cjbalai8Vew87e:c:M:cjbabcQfhbaecefgecK9hmbkcbhoinc;Y:L:cjbhrcbhvindnadavfgwRbbce9hmbavcC2c;W:L:cjbfhDcbhbcehqavc;W;n:cjbfhkinabcitc:G:H:cjbfhlcbhbcbheinaeavab4ceGalabfRbbtVheabcefgbcw9hmbkdnadaecFeGgxfgmRbbmbaxcC2c;W:L:cjbfhPcbhbcehsindnaDabcq2gif8VebgbTmbaraifheaPaifhiinaialabcl4csGfRbbcltalabcw4csGfRbbcwtValabcsGfRbbV87ebaicdfhiae8VebhbaecdfheabmbkkcehbasceGhecbhsaembkamce86bbaxakRbb86b;W;n:cjbkcehbaqceGhlcbhqalmbkawcd86bbkarcCfhravcefgvcjd9hmbkaocefgoci9hmbkcbhic;W:L:cjbhvincuhlavhbinalcefhlab8Vebheabcdfhbaembkaial86b;W;p:cjbavcCfhvaicefgicjd9hmbkadcjdf8Kjjjjbk9DeeuabcFeaicdtz:xjjjbhlcbhbdnadTmbindnalaeydbcdtfgiydbcu9hmbaiabBdbabcefhbkaeclfheadcufgdmbkkabk;Bidqui998Jjjjjbc;Wb9Rgl8Kjjjjbalcxfcbc;Kbz:xjjjb8Aadcd4adfhvcehoinaogrcethoarav6mbkalcuarcdtgoarcFFFFi0Ecbyd;y:L:cjbHjjjjbbgvBdxavcFeaoz:xjjjbhwdnadTmbaicd4hDarcufhqcbhkindndnawcbaeakaD2cdtfgrydlgiaicjjjj94SEgocH4ao7c:F:b:DD2cbarydbgxaxcjjjj94SEgocH4ao7c;D;O:B8J27cbarydwgmamcjjjj94SEgrcH4ar7c:3F;N8N27aqGgvcdtfgrydbgocuSmbam::hPai::hsax::hzcehiinaihrdnaeaoaD2cdtfgiIdbaz9CmbaiIdlas9CmbaiIdwaP9BmikarcefhiawavarfaqGgvcdtfgrydbgocu9hmbkkarakBdbakhokabakcdtfaoBdbakcefgkad9hmbkkalydxcbyd;C:L:cjbH:bjjjbbalc;Wbf8Kjjjjbk9teiucbcbyd;G:L:cjbgeabcifc98GfgbBd;G:L:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabk9teiucbcbyd;G:L:cjbgeabcrfc94GfgbBd;G:L:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikTeeucbabcbyd;G:L:cjbge9Rcifc98GaefgbBd;G:L:cjbdnabZbcztge9nmbabae9RcFFifcz4nb8Akk6eiucbhidnadTmbdninabRbbglaeRbbgv9hmeaecefheabcefhbadcufgdmbxdkkalav9Rhikaikk;0vdbcj:Gdk;yvFFuuFFuuFFuuFFuFFFuFFFuFbbbbbbbbebbbdbbbbbbbebbbebbbdbbbbbbbbbbbeeeeeebebbeebbebbebbbeeebbbbebbbbbbbbbbbbbbbbbbbeeeeeeebebbbeeebbeebbbbbebbbbbebebbbbbbbbbbbbbbbdiorbelvlbodveribbbbbbbbbbbbbbbbbbbbbbebbbbbbbbbbbbbbbbbbbbbibbbbbbbbbbbbbbbbbbbbbobbbbbbbbbbbbbbbbbbbbbrbaebbbbbbbbbbbbbbbbbbsd8We8YbbbbbbbhiaebbbbbbQe8Ke9cebbbbbbbbbbbbbbbbLb8KebbbbbbbbbbbbbbbbbbKbbbbbbbbbbbbbbbbbbbbbYeJbilbbbbbbbbbbbbbbbbEe80e8WlbbbbbbzlAbbbbbbb5eJdnibbbbbbai8Kbbbbbbb8Ee9ce8Ylcibbbb8Yebbbbbbbb8FdOlAdbbbbbb80e8Ylbbbbbb88eTi8KiJv8Jlbbbbbbbbbbbb89e9td8Kv9qibbbbndlvaibbbbZd8Li8KvbbbbbbJdTibbbbbb9Pe81b9GvoiBvbbbbbbbbbbbb9Re9JbvoWibbbbvibbbbbbbb9VeWi9Gvbbbbbb8WvBbbbbbbb9:b9ceBvbbbbbbbbbbbbbbbbubWibbbbbbbbbbbbbbbbbb;Wd9hvSrbbbbbbWl9NvbbbbbbFbbbbbbbbbbbbbbbbbbbbbFFuuFFuuFFuuFFuFFFuFFFuFbc;y:Ldkxebbbdbbb;W:Obb";
      var wasmpack = new Uint8Array([
        32,
        0,
        65,
        2,
        1,
        106,
        34,
        33,
        3,
        128,
        11,
        4,
        13,
        64,
        6,
        253,
        10,
        7,
        15,
        116,
        127,
        5,
        8,
        12,
        40,
        16,
        19,
        54,
        20,
        9,
        27,
        255,
        113,
        17,
        42,
        67,
        24,
        23,
        146,
        148,
        18,
        14,
        22,
        45,
        70,
        69,
        56,
        114,
        101,
        21,
        25,
        63,
        75,
        136,
        108,
        28,
        118,
        29,
        73,
        115
      ]);
      if (typeof WebAssembly !== "object") {
        return {
          supported: false
        };
      }
      var instance;
      var ready = WebAssembly.instantiate(unpack(wasm), {}).then(function(result) {
        instance = result.instance;
        instance.exports.__wasm_call_ctors();
      });
      function unpack(data) {
        var result = new Uint8Array(data.length);
        for (var i = 0; i < data.length; ++i) {
          var ch = data.charCodeAt(i);
          result[i] = ch > 96 ? ch - 97 : ch > 64 ? ch - 39 : ch + 4;
        }
        var write = 0;
        for (var i = 0; i < data.length; ++i) {
          result[write++] = result[i] < 60 ? wasmpack[result[i]] : (result[i] - 60) * 64 + result[++i];
        }
        return result.buffer.slice(0, write);
      }
      function assert(cond) {
        if (!cond) {
          throw new Error("Assertion failed");
        }
      }
      function bytes(view) {
        return new Uint8Array(view.buffer, view.byteOffset, view.byteLength);
      }
      function genremap(fun, positions, vertices, stride) {
        var sbrk = instance.exports.sbrk;
        var rp = sbrk(vertices * 4);
        var sp = sbrk(vertices * stride * 4);
        var heap = new Uint8Array(instance.exports.memory.buffer);
        heap.set(bytes(positions), sp);
        fun(rp, sp, vertices, stride * 4);
        heap = new Uint8Array(instance.exports.memory.buffer);
        var remap = new Uint32Array(vertices);
        new Uint8Array(remap.buffer).set(heap.subarray(rp, rp + vertices * 4));
        sbrk(rp - sbrk(0));
        return remap;
      }
      function reorder(fun, indices, vertices) {
        var sbrk = instance.exports.sbrk;
        var ip = sbrk(indices.length * 4);
        var rp = sbrk(vertices * 4);
        var heap = new Uint8Array(instance.exports.memory.buffer);
        var indices8 = bytes(indices);
        heap.set(indices8, ip);
        var unique = fun(rp, ip, indices.length, vertices);
        heap = new Uint8Array(instance.exports.memory.buffer);
        var remap = new Uint32Array(vertices);
        new Uint8Array(remap.buffer).set(heap.subarray(rp, rp + vertices * 4));
        sbrk(ip - sbrk(0));
        for (var i = 0; i < indices.length; ++i) indices[i] = remap[indices[i]];
        return [remap, unique];
      }
      function maxindex(source) {
        var result = 0;
        for (var i = 0; i < source.length; ++i) {
          var index = source[i];
          result = result < index ? index : result;
        }
        return result;
      }
      function simplify(fun, indices, index_count, vertex_positions, vertex_count, vertex_positions_stride, target_index_count, target_error, options) {
        var sbrk = instance.exports.sbrk;
        var te = sbrk(4);
        var ti = sbrk(index_count * 4);
        var sp = sbrk(vertex_count * vertex_positions_stride);
        var si = sbrk(index_count * 4);
        var heap = new Uint8Array(instance.exports.memory.buffer);
        heap.set(bytes(vertex_positions), sp);
        heap.set(bytes(indices), si);
        var result = fun(ti, si, index_count, sp, vertex_count, vertex_positions_stride, target_index_count, target_error, options, te);
        heap = new Uint8Array(instance.exports.memory.buffer);
        var target = new Uint32Array(result);
        bytes(target).set(heap.subarray(ti, ti + result * 4));
        var error = new Float32Array(1);
        bytes(error).set(heap.subarray(te, te + 4));
        sbrk(te - sbrk(0));
        return [target, error[0]];
      }
      function simplifyAttr(fun, indices, index_count, vertex_positions, vertex_count, vertex_positions_stride, vertex_attributes, vertex_attributes_stride, attribute_weights, vertex_lock, target_index_count, target_error, options) {
        var sbrk = instance.exports.sbrk;
        var te = sbrk(4);
        var ti = sbrk(index_count * 4);
        var sp = sbrk(vertex_count * vertex_positions_stride);
        var sa = sbrk(vertex_count * vertex_attributes_stride);
        var sw = sbrk(attribute_weights.length * 4);
        var si = sbrk(index_count * 4);
        var vl = vertex_lock ? sbrk(vertex_count) : 0;
        var heap = new Uint8Array(instance.exports.memory.buffer);
        heap.set(bytes(vertex_positions), sp);
        heap.set(bytes(vertex_attributes), sa);
        heap.set(bytes(attribute_weights), sw);
        heap.set(bytes(indices), si);
        if (vertex_lock) {
          heap.set(bytes(vertex_lock), vl);
        }
        var result = fun(
          ti,
          si,
          index_count,
          sp,
          vertex_count,
          vertex_positions_stride,
          sa,
          vertex_attributes_stride,
          sw,
          attribute_weights.length,
          vl,
          target_index_count,
          target_error,
          options,
          te
        );
        heap = new Uint8Array(instance.exports.memory.buffer);
        var target = new Uint32Array(result);
        bytes(target).set(heap.subarray(ti, ti + result * 4));
        var error = new Float32Array(1);
        bytes(error).set(heap.subarray(te, te + 4));
        sbrk(te - sbrk(0));
        return [target, error[0]];
      }
      function simplifyUpdate(fun, indices, index_count, vertex_positions, vertex_count, vertex_positions_stride, vertex_attributes, vertex_attributes_stride, attribute_weights, vertex_lock, target_index_count, target_error, options) {
        var sbrk = instance.exports.sbrk;
        var te = sbrk(4);
        var sp = sbrk(vertex_count * vertex_positions_stride);
        var sa = sbrk(vertex_count * vertex_attributes_stride);
        var sw = sbrk(attribute_weights.length * 4);
        var si = sbrk(index_count * 4);
        var vl = vertex_lock ? sbrk(vertex_count) : 0;
        var heap = new Uint8Array(instance.exports.memory.buffer);
        heap.set(bytes(vertex_positions), sp);
        heap.set(bytes(vertex_attributes), sa);
        heap.set(bytes(attribute_weights), sw);
        heap.set(bytes(indices), si);
        if (vertex_lock) {
          heap.set(bytes(vertex_lock), vl);
        }
        var result = fun(
          si,
          index_count,
          sp,
          vertex_count,
          vertex_positions_stride,
          sa,
          vertex_attributes_stride,
          sw,
          attribute_weights.length,
          vl,
          target_index_count,
          target_error,
          options,
          te
        );
        heap = new Uint8Array(instance.exports.memory.buffer);
        bytes(indices).set(heap.subarray(si, si + result * 4));
        bytes(vertex_positions).set(heap.subarray(sp, sp + vertex_count * vertex_positions_stride));
        bytes(vertex_attributes).set(heap.subarray(sa, sa + vertex_count * vertex_attributes_stride));
        var error = new Float32Array(1);
        bytes(error).set(heap.subarray(te, te + 4));
        sbrk(te - sbrk(0));
        return [result, error[0]];
      }
      function simplifyScale(fun, vertex_positions, vertex_count, vertex_positions_stride) {
        var sbrk = instance.exports.sbrk;
        var sp = sbrk(vertex_count * vertex_positions_stride);
        var heap = new Uint8Array(instance.exports.memory.buffer);
        heap.set(bytes(vertex_positions), sp);
        var result = fun(sp, vertex_count, vertex_positions_stride);
        sbrk(sp - sbrk(0));
        return result;
      }
      function simplifyPoints(fun, vertex_positions, vertex_count, vertex_positions_stride, vertex_colors, vertex_colors_stride, color_weight, target_vertex_count) {
        var sbrk = instance.exports.sbrk;
        var ti = sbrk(target_vertex_count * 4);
        var sp = sbrk(vertex_count * vertex_positions_stride);
        var sc = vertex_colors ? sbrk(vertex_count * vertex_colors_stride) : 0;
        var heap = new Uint8Array(instance.exports.memory.buffer);
        heap.set(bytes(vertex_positions), sp);
        if (vertex_colors) {
          heap.set(bytes(vertex_colors), sc);
        }
        var result = fun(ti, sp, vertex_count, vertex_positions_stride, sc, vertex_colors_stride, color_weight, target_vertex_count);
        heap = new Uint8Array(instance.exports.memory.buffer);
        var target = new Uint32Array(result);
        bytes(target).set(heap.subarray(ti, ti + result * 4));
        sbrk(ti - sbrk(0));
        return target;
      }
      function simplifySloppy(fun, indices, index_count, vertex_positions, vertex_count, vertex_positions_stride, vertex_lock, target_index_count, target_error) {
        var sbrk = instance.exports.sbrk;
        var te = sbrk(4);
        var ti = sbrk(index_count * 4);
        var sp = sbrk(vertex_count * vertex_positions_stride);
        var si = sbrk(index_count * 4);
        var vl = vertex_lock ? sbrk(vertex_count) : 0;
        var heap = new Uint8Array(instance.exports.memory.buffer);
        heap.set(bytes(vertex_positions), sp);
        heap.set(bytes(indices), si);
        if (vertex_lock) {
          heap.set(bytes(vertex_lock), vl);
        }
        var result = fun(ti, si, index_count, sp, vertex_count, vertex_positions_stride, vl, target_index_count, target_error, te);
        heap = new Uint8Array(instance.exports.memory.buffer);
        var target = new Uint32Array(result);
        bytes(target).set(heap.subarray(ti, ti + result * 4));
        var error = new Float32Array(1);
        bytes(error).set(heap.subarray(te, te + 4));
        sbrk(te - sbrk(0));
        return [target, error[0]];
      }
      function simplifyPrune(fun, indices, index_count, vertex_positions, vertex_count, vertex_positions_stride, target_error) {
        var sbrk = instance.exports.sbrk;
        var ti = sbrk(index_count * 4);
        var sp = sbrk(vertex_count * vertex_positions_stride);
        var si = sbrk(index_count * 4);
        var heap = new Uint8Array(instance.exports.memory.buffer);
        heap.set(bytes(vertex_positions), sp);
        heap.set(bytes(indices), si);
        var result = fun(ti, si, index_count, sp, vertex_count, vertex_positions_stride, target_error);
        heap = new Uint8Array(instance.exports.memory.buffer);
        var target = new Uint32Array(result);
        bytes(target).set(heap.subarray(ti, ti + result * 4));
        sbrk(ti - sbrk(0));
        return target;
      }
      function remesh(fun, indices, vertex_positions, vertex_positions_stride, resolution, options) {
        var sbrk = instance.exports.sbrk;
        var sp = sbrk(vertex_positions.byteLength);
        var si = sbrk(indices.byteLength);
        var heap = new Uint8Array(instance.exports.memory.buffer);
        heap.set(bytes(vertex_positions), sp);
        heap.set(bytes(indices), si);
        var vertex_count = vertex_positions.byteLength / vertex_positions_stride;
        var capacity = fun(0, 0, si, indices.length, sp, vertex_count, vertex_positions_stride, resolution, options);
        var tp = sbrk(capacity * 9 * 4);
        var count = fun(tp, capacity, si, indices.length, sp, vertex_count, vertex_positions_stride, resolution, options);
        assert(count <= capacity);
        heap = new Uint8Array(instance.exports.memory.buffer);
        var target = new Float32Array(count * 9);
        bytes(target).set(heap.subarray(tp, tp + target.byteLength));
        sbrk(sp - sbrk(0));
        return target;
      }
      var simplifyOptions = {
        LockBorder: 1,
        Sparse: 2,
        ErrorAbsolute: 4,
        Prune: 8,
        Regularize: 16,
        Permissive: 32,
        RegularizeLight: 64,
        PreserveFolds: 128,
        ErrorClamped: 256,
        _InternalDebug: 1 << 30
        // internal, don't use!
      };
      var remeshOptions = {
        Shell: 1,
        Solve: 2,
        Thicken: 0,
        // currently a no-op but may be re-added in the future
        _InternalDebug: 1 << 30
        // internal, don't use!
      };
      return {
        ready,
        supported: true,
        compactMesh: function(indices) {
          assert(
            indices instanceof Uint32Array || indices instanceof Int32Array || indices instanceof Uint16Array || indices instanceof Int16Array
          );
          assert(indices.length % 3 == 0);
          var indices32 = indices.BYTES_PER_ELEMENT == 4 ? indices : new Uint32Array(indices);
          var result = reorder(instance.exports.meshopt_optimizeVertexFetchRemap, indices32, maxindex(indices) + 1);
          if (indices !== indices32) {
            for (var i = 0; i < indices32.length; ++i) {
              indices[i] = indices32[i];
            }
          }
          return result;
        },
        generatePositionRemap: function(vertex_positions, vertex_positions_stride) {
          assert(vertex_positions instanceof Float32Array);
          assert(vertex_positions.length % vertex_positions_stride == 0);
          assert(vertex_positions_stride >= 3);
          return genremap(
            instance.exports.meshopt_generatePositionRemap,
            vertex_positions,
            vertex_positions.length / vertex_positions_stride,
            vertex_positions_stride
          );
        },
        simplify: function(indices, vertex_positions, vertex_positions_stride, target_index_count, target_error, flags) {
          assert(
            indices instanceof Uint32Array || indices instanceof Int32Array || indices instanceof Uint16Array || indices instanceof Int16Array
          );
          assert(indices.length % 3 == 0);
          assert(vertex_positions instanceof Float32Array);
          assert(vertex_positions.length % vertex_positions_stride == 0);
          assert(vertex_positions_stride >= 3);
          assert(target_index_count >= 0 && target_index_count <= indices.length);
          assert(target_index_count % 3 == 0);
          assert(target_error >= 0);
          var options = 0;
          for (var i = 0; i < (flags ? flags.length : 0); ++i) {
            assert(flags[i] in simplifyOptions);
            options |= simplifyOptions[flags[i]];
          }
          var indices32 = indices.BYTES_PER_ELEMENT == 4 ? indices : new Uint32Array(indices);
          var result = simplify(
            instance.exports.meshopt_simplify,
            indices32,
            indices.length,
            vertex_positions,
            vertex_positions.length / vertex_positions_stride,
            vertex_positions_stride * 4,
            target_index_count,
            target_error,
            options
          );
          result[0] = indices instanceof Uint32Array ? result[0] : new indices.constructor(result[0]);
          return result;
        },
        simplifyWithAttributes: function(indices, vertex_positions, vertex_positions_stride, vertex_attributes, vertex_attributes_stride, attribute_weights, vertex_lock, target_index_count, target_error, flags) {
          assert(
            indices instanceof Uint32Array || indices instanceof Int32Array || indices instanceof Uint16Array || indices instanceof Int16Array
          );
          assert(indices.length % 3 == 0);
          assert(vertex_positions instanceof Float32Array);
          assert(vertex_positions.length % vertex_positions_stride == 0);
          assert(vertex_positions_stride >= 3);
          assert(vertex_attributes instanceof Float32Array);
          assert(vertex_attributes.length == vertex_attributes_stride * (vertex_positions.length / vertex_positions_stride));
          assert(vertex_attributes_stride >= 0);
          assert(vertex_lock == null || vertex_lock instanceof Uint8Array);
          assert(vertex_lock == null || vertex_lock.length == vertex_positions.length / vertex_positions_stride);
          assert(target_index_count >= 0 && target_index_count <= indices.length);
          assert(target_index_count % 3 == 0);
          assert(target_error >= 0);
          assert(Array.isArray(attribute_weights));
          assert(vertex_attributes_stride >= attribute_weights.length);
          assert(attribute_weights.length <= 32);
          for (var i = 0; i < attribute_weights.length; ++i) {
            assert(attribute_weights[i] >= 0);
          }
          var options = 0;
          for (var i = 0; i < (flags ? flags.length : 0); ++i) {
            assert(flags[i] in simplifyOptions);
            options |= simplifyOptions[flags[i]];
          }
          var indices32 = indices.BYTES_PER_ELEMENT == 4 ? indices : new Uint32Array(indices);
          var result = simplifyAttr(
            instance.exports.meshopt_simplifyWithAttributes,
            indices32,
            indices.length,
            vertex_positions,
            vertex_positions.length / vertex_positions_stride,
            vertex_positions_stride * 4,
            vertex_attributes,
            vertex_attributes_stride * 4,
            new Float32Array(attribute_weights),
            vertex_lock,
            target_index_count,
            target_error,
            options
          );
          result[0] = indices instanceof Uint32Array ? result[0] : new indices.constructor(result[0]);
          return result;
        },
        simplifyWithUpdate: function(indices, vertex_positions, vertex_positions_stride, vertex_attributes, vertex_attributes_stride, attribute_weights, vertex_lock, target_index_count, target_error, flags) {
          assert(
            indices instanceof Uint32Array || indices instanceof Int32Array || indices instanceof Uint16Array || indices instanceof Int16Array
          );
          assert(indices.length % 3 == 0);
          assert(vertex_positions instanceof Float32Array);
          assert(vertex_positions.length % vertex_positions_stride == 0);
          assert(vertex_positions_stride >= 3);
          assert(vertex_attributes instanceof Float32Array);
          assert(vertex_attributes.length == vertex_attributes_stride * (vertex_positions.length / vertex_positions_stride));
          assert(vertex_attributes_stride >= 0);
          assert(vertex_lock == null || vertex_lock instanceof Uint8Array);
          assert(vertex_lock == null || vertex_lock.length == vertex_positions.length / vertex_positions_stride);
          assert(target_index_count >= 0 && target_index_count <= indices.length);
          assert(target_index_count % 3 == 0);
          assert(target_error >= 0);
          assert(Array.isArray(attribute_weights));
          assert(vertex_attributes_stride >= attribute_weights.length);
          assert(attribute_weights.length <= 32);
          for (var i = 0; i < attribute_weights.length; ++i) {
            assert(attribute_weights[i] >= 0);
          }
          var options = 0;
          for (var i = 0; i < (flags ? flags.length : 0); ++i) {
            assert(flags[i] in simplifyOptions);
            options |= simplifyOptions[flags[i]];
          }
          var indices32 = indices.BYTES_PER_ELEMENT == 4 ? indices : new Uint32Array(indices);
          var result = simplifyUpdate(
            instance.exports.meshopt_simplifyWithUpdate,
            indices32,
            indices.length,
            vertex_positions,
            vertex_positions.length / vertex_positions_stride,
            vertex_positions_stride * 4,
            vertex_attributes,
            vertex_attributes_stride * 4,
            new Float32Array(attribute_weights),
            vertex_lock,
            target_index_count,
            target_error,
            options
          );
          if (indices !== indices32) {
            for (var i = 0; i < result[0]; ++i) {
              indices[i] = indices32[i];
            }
          }
          return result;
        },
        getScale: function(vertex_positions, vertex_positions_stride) {
          assert(vertex_positions instanceof Float32Array);
          assert(vertex_positions.length % vertex_positions_stride == 0);
          assert(vertex_positions_stride >= 3);
          return simplifyScale(
            instance.exports.meshopt_simplifyScale,
            vertex_positions,
            vertex_positions.length / vertex_positions_stride,
            vertex_positions_stride * 4
          );
        },
        simplifyPoints: function(vertex_positions, vertex_positions_stride, target_vertex_count, vertex_colors, vertex_colors_stride, color_weight) {
          assert(vertex_positions instanceof Float32Array);
          assert(vertex_positions.length % vertex_positions_stride == 0);
          assert(vertex_positions_stride >= 3);
          assert(target_vertex_count >= 0 && target_vertex_count <= vertex_positions.length / vertex_positions_stride);
          if (vertex_colors) {
            assert(vertex_colors instanceof Float32Array);
            assert(vertex_colors.length % vertex_colors_stride == 0);
            assert(vertex_colors_stride >= 3);
            assert(vertex_positions.length / vertex_positions_stride == vertex_colors.length / vertex_colors_stride);
            return simplifyPoints(
              instance.exports.meshopt_simplifyPoints,
              vertex_positions,
              vertex_positions.length / vertex_positions_stride,
              vertex_positions_stride * 4,
              vertex_colors,
              vertex_colors_stride * 4,
              color_weight || 0,
              target_vertex_count
            );
          } else {
            return simplifyPoints(
              instance.exports.meshopt_simplifyPoints,
              vertex_positions,
              vertex_positions.length / vertex_positions_stride,
              vertex_positions_stride * 4,
              void 0,
              0,
              0,
              target_vertex_count
            );
          }
        },
        simplifySloppy: function(indices, vertex_positions, vertex_positions_stride, vertex_lock, target_index_count, target_error) {
          assert(
            indices instanceof Uint32Array || indices instanceof Int32Array || indices instanceof Uint16Array || indices instanceof Int16Array
          );
          assert(indices.length % 3 == 0);
          assert(vertex_positions instanceof Float32Array);
          assert(vertex_positions.length % vertex_positions_stride == 0);
          assert(vertex_positions_stride >= 3);
          assert(vertex_lock == null || vertex_lock instanceof Uint8Array);
          assert(vertex_lock == null || vertex_lock.length == vertex_positions.length / vertex_positions_stride);
          assert(target_index_count >= 0 && target_index_count <= indices.length);
          assert(target_index_count % 3 == 0);
          assert(target_error >= 0);
          var indices32 = indices.BYTES_PER_ELEMENT == 4 ? indices : new Uint32Array(indices);
          var result = simplifySloppy(
            instance.exports.meshopt_simplifySloppy,
            indices32,
            indices.length,
            vertex_positions,
            vertex_positions.length / vertex_positions_stride,
            vertex_positions_stride * 4,
            vertex_lock,
            target_index_count,
            target_error
          );
          result[0] = indices instanceof Uint32Array ? result[0] : new indices.constructor(result[0]);
          return result;
        },
        simplifyPrune: function(indices, vertex_positions, vertex_positions_stride, target_error) {
          assert(
            indices instanceof Uint32Array || indices instanceof Int32Array || indices instanceof Uint16Array || indices instanceof Int16Array
          );
          assert(indices.length % 3 == 0);
          assert(vertex_positions instanceof Float32Array);
          assert(vertex_positions.length % vertex_positions_stride == 0);
          assert(vertex_positions_stride >= 3);
          assert(target_error >= 0);
          var indices32 = indices.BYTES_PER_ELEMENT == 4 ? indices : new Uint32Array(indices);
          var result = simplifyPrune(
            instance.exports.meshopt_simplifyPrune,
            indices32,
            indices.length,
            vertex_positions,
            vertex_positions.length / vertex_positions_stride,
            vertex_positions_stride * 4,
            target_error
          );
          result = indices instanceof Uint32Array ? result : new indices.constructor(result);
          return result;
        },
        remesh: function(indices, vertex_positions, vertex_positions_stride, resolution, flags) {
          assert(
            indices instanceof Uint32Array || indices instanceof Int32Array || indices instanceof Uint16Array || indices instanceof Int16Array
          );
          assert(indices.length % 3 == 0);
          assert(vertex_positions instanceof Float32Array);
          assert(vertex_positions.length % vertex_positions_stride == 0);
          assert(vertex_positions_stride >= 3);
          assert(resolution >= 4 && resolution <= 256);
          var options = 0;
          for (var i = 0; i < (flags ? flags.length : 0); ++i) {
            assert(flags[i] in remeshOptions);
            options |= remeshOptions[flags[i]];
          }
          var indices32 = indices.BYTES_PER_ELEMENT == 4 ? indices : new Uint32Array(indices);
          return remesh(instance.exports.meshopt_remesh, indices32, vertex_positions, vertex_positions_stride * 4, resolution, options);
        }
      };
    })();
  }
});

// node_modules/meshoptimizer/meshopt_clusterizer.js
var MeshoptClusterizer;
var init_meshopt_clusterizer = __esm({
  "node_modules/meshoptimizer/meshopt_clusterizer.js"() {
    MeshoptClusterizer = (function() {
      var wasm = "b9H79Tebbbe:neP9Geueu9Geub9Gbb9Giuuueu9Gmuuuuuuuuuuu9999eu9Gouuuuuueu9Gruuuuuuub9Gxuuuuuuuuuuuueu9Gxuuuuuuuuuuu99eu9GPuuuuuuuuuuuuu99b9Gouuuuuub9Gwuuuuuuuub9Gvuuuuub9GluuuubiQXdilvorwDqokoqxmbiibeilve9Weiiviebeoweuecj:Gdkr;Zeqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9I919P29K9nW79O2Wt79c9V919U9KbeY9TW79O9V9Wt9F9I919P29K9nW79O2Wt7S2W94bd39TW79O9V9Wt9F9I919P29K9nW79O2Wt79t9W9Ht9P9H2bo39TW79O9V9Wt9F9J9V9T9W91tWJ2917tWV9c9V919U9K7bw39TW79O9V9Wt9F9J9V9T9W91tW9nW79O2Wt9c9V919U9K7bkE9TW79O9V9Wt9F9J9V9T9W91tW9t9W9OWVW9c9V919U9K7bxL9TW79O9V9Wt9F9V9Wt9P9T9P96W9nW79O2WtbPl79IV9RbsDwebcekdOAq;W:leXdbkIbabaec9:fgefcufae9Ugeabci9Uadfcufad9Ugbaeab0Ek:88JDPue99eux99due99euo99iu8Jjjjjbc:WD9Rgm8KjjjjbdndnalmbcbhPxekamc:Cwfcbc;Kbz:rjjjb8AcuaocdtgsaocFFFFi0Ehzcbyd;0:G:cjbhHdndnalcb9imbaoal9nmbamazaHHjjjjbbgHBd:CwamceBd;8wamazcbyd;0:G:cjbHjjjjbbgOBd:GwamcdBd;8wamcualcdtalcFFFFi0Ecbyd;0:G:cjbHjjjjbbgABd:KwamciBd;8waihzalhsinaHazydbcdtfcbBdbazclfhzascufgsmbkaihzalhsinaHazydbcdtfgCaCydbcefBdbazclfhzascufgsmbkaihzalhCcbhXindnaHazydbcdtgQfgsydbcb9imbaOaQfaXBdbasasydbgQcjjjj94VBdbaQaXfhXkazclfhzaCcufgCmbkalci9UhLdnalci6mbcbhzaihsinascwfydbhCasclfydbhXaOasydbcdtfgQaQydbgQcefBdbaAaQcdtfazBdbaOaXcdtfgXaXydbgXcefBdbaAaXcdtfazBdbaOaCcdtfgCaCydbgCcefBdbaAaCcdtfazBdbascxfhsaLazcefgz9hmbkkaihzalhsindnaHazydbcdtgCfgXydbgQcu9kmbaXaQcFFFFrGgQBdbaOaCfgCaCydbaQ9RBdbkazclfhzascufgsmbxdkkamazaHHjjjjbbgHBd:CwamceBd;8wamazcbyd;0:G:cjbHjjjjbbgOBd:GwamcdBd;8wamcualcdtalcFFFFi0Ecbyd;0:G:cjbHjjjjbbgABd:KwamciBd;8waHcbasz:rjjjbhXaihzalhsinaXazydbcdtfgCaCydbcefBdbazclfhzascufgsmbkalci9UhLdnaoTmbcbhzaOhsaXhCaohQinasazBdbasclfhsaCydbazfhzaCclfhCaQcufgQmbkkdnalci6mbcbhzaihsinascwfydbhCasclfydbhQaOasydbcdtfgKaKydbgKcefBdbaAaKcdtfazBdbaOaQcdtfgQaQydbgQcefBdbaAaQcdtfazBdbaOaCcdtfgCaCydbgCcefBdbaAaCcdtfazBdbascxfhsaLazcefgz9hmbkkaoTmbcbhzaohsinaOazfgCaCydbaXazfydb9RBdbazclfhzascufgsmbkkamaLcbyd;0:G:cjbHjjjjbbgzBd:OwamclBd;8wazcbaLz:rjjjbhYamcuaLcK2alcjjjjd0Ecbyd;0:G:cjbHjjjjbbg8ABd:SwamcvBd;8wJbbbbhEdnalci6g3mbarcd4hKaihsa8AhzaLhrJbbbbh5inavasclfydbaK2cdtfgCIdlh8EavasydbaK2cdtfgXIdlhEavascwfydbaK2cdtfgQIdlh8FaCIdwhaaXIdwhhaQIdwhgazaCIdbg8JaXIdbg8KMaQIdbg8LMJbbnn:vUdbazclfaXIdlaCIdlMaQIdlMJbbnn:vUdbaQIdwh8MaCIdwh8NaXIdwhyazcxfa8EaE:tg8Eagah:tggNaaah:tgaa8FaE:tghN:tgEJbbbbJbbjZa8Ja8K:tg8FahNa8Ea8La8K:tg8KN:tghahNaEaENaaa8KNa8FagN:tgEaENMMg8K:rg8E:va8KJbbbb9BEg8KNUdbazczfaEa8KNUdbazcCfaha8KNUdbazcwfa8Maya8NMMJbbnn:vUdba5a8EMh5ascxfhsazcKfhzarcufgrmbka5aL:Z:vJbbbZNhEkamcuaLcdtalcFFFF970Ecbyd;0:G:cjbHjjjjbbgCBd:WwamcoBd;8waq:Zhhdna3mbcbhzaChsinasazBdbasclfhsaLazcefgz9hmbkkaEahNhhamcuaLcltalcFFFFd0Ecbyd;0:G:cjbHjjjjbbg8PBd:0wamcrBd;8wcba8Pa8AaCaLcbz:djjjb8AJFFuuh8MJFFuuh8NJFFuuhydnalci6mbJFFuuhya8AhzaLhsJFFuuh8NJFFuuh8MinazcwfIdbgEa8Ma8MaE9EEh8MazclfIdbgEa8Na8NaE9EEh8NazIdbgEayayaE9EEhyazcKfhzascufgsmbkkah:rhEamaocetgzcuaocu9kEcbyd;0:G:cjbHjjjjbbgCBd:4wdndnaoal9nmbaihzalhsinaCazydbcetfcFFi87ebazclfhzascufgsmbxdkkaCcFeazz:rjjjb8AkaEJbbbZNh8JcuhIdnalci6mbcbhsJFFuuhEa8AhzcuhIinazcwfIdba8M:tghahNazIdbay:tghahNazclfIdba8N:tghahNMM:rghaEaIcuSahaE9DVgXEhEasaIaXEhIazcKfhzaLascefgs9hmbkkamczfcbcjwz:rjjjb8Aam9cb83iwam9cb83ibaxa8JNh8RJbbjZak:th8Lcbh8SJbbbbhRJbbbbh8UJbbbbh8VJbbbbh8WJbbbbh8XJbbbbh8Ycbh8ZcbhPinJbbbbhEdna8STmbJbbjZa8S:Z:vhEkJbbbbhhdna8Ya8YNa8Wa8WNa8Xa8XNMMg8KJbbbb9BmbJbbjZa8K:r:vhhka8VaENh8Ka8UaENh5aRaENh8EaIhLdndndndndna8SaPVTmbamydwg80Tmea8YahNh8Fa8XahNhaa8WahNhgaeamydbcdtfh81cbh3JFFuuhEcvhQcuhLindnaHa81a3cdtfydbcdtgzfydbgvTmbaAaOazfydbcdtfhsindndnaCaiasydbgKcx2fgzclfydbgrcetf8Vebcs4aCazydbgXcetf8Vebcs4faCazcwfydbglcetf8Vebcs4fgombcbhzxekcehzaHaXcdtfydbgXceSmbcehzaHarcdtfydbgrceSmbcehzaHalcdtfydbglceSmbdnarcdSaXcdSfalcdSfcd6mbaocefhzxekaocdfhzkdnazaQ9kmba8AaKcK2fgXIdwa8K:tghahNaXIdba8E:tghahNaXIdla5:tghahNMM:ra8J:va8LNJbbjZMJ9VO:d86JbbjZaXIdCa8FNaXIdxagNaaaXIdzNMMakN:tghahJ9VO:d869DENghaEazaQ6ahaE9DVgXEhEaKaLaXEhLazaQaXEhQkasclfhsavcufgvmbkka3cefg3a809hmbkkaLcu9hmekama8KUd:ODama5Ud:KDama8EUd:GDamcuBd:qDamcFFF;7rBdjDa8Pcba8AaYamc:GDfamc:qDfamcjDfz:ejjjbamyd:qDhLdndnaxJbbbb9ETmba8SaD6mbaLcuSmeceh3amIdjDa8R9EmixdkaLcu9hmekdna8STmbabaPcltfgHam8Piw83dwaHam8Pib83dbaPcefhPkc3hHinamc:CwfaHfydbcbyd;4:G:cjbH:bjjjbbaHc98fgHc989hmbxvkkcbh3a8Saq9pmbamydwaCaiaLcx2fgzydbcetf8Vebcs4aCazcwfydbcetf8Vebcs4faCazclfydbcetf8Vebcs4ffaw9nmekcbhzcbhsdna8ZTmbcbhsamczfhXinamczfascdtfaXydbgQBdbaXclfhXasaYaQfRbbTfhsa8Zcufg8ZmbkkamydwhlamydbhXam9cu83i:GDam9cu83i:ODam9cu83i:qDam9cu83i:yDinamcjDfazfcFFF;7rBdbazclfgzcz9hmbkasc;8easclfc:bd6Eg8Zcdth80dnalTmbaeaXcdtfhocbhrindnaHaoarcdtfydbcdtgzfydbgvTmbaAaOazfydbcdtfhscuhQcuhzinaHaiasydbgKcx2fgXclfydbcdtfydbaHaXydbcdtfydbfaHaXcwfydbcdtfydbfgXazaXaz6gXEhzaKaQaXEhQasclfhsavcufgvmbkaQcuSmba8AaQcK2fgsIdwa8M:tgEaENasIdbay:tgEaENasIdla8N:tgEaENMM:rhEcbhsindndnazamc:qDfasfgvydbgX6mbazaX9hmeaEamcjDfasfIdb9FTmekavazBdbamc:GDfasfaQBdbamcjDfasfaEUdbxdkasclfgscz9hmbkkarcefgral9hmbkkamczfa80fhQcbhzcbhsindnamc:GDfazfydbgXcuSmbaQascdtfaXBdbascefhskazclfgzcz9hmbkasa8Zfg8ZTmbJFFuuhhcuhKamczfhza8ZhvcuhQina8AazydbgXcK2fgsIdwa8M:tgEaENasIdbay:tgEaENasIdla8N:tgEaENMM:rhEdndnaHaiaXcx2fgsclfydbcdtfydbaHasydbcdtfydbfaHascwfydbcdtfydbfgsaQ6mbasaQ9hmeaEah9DTmekaEhhashQaXhKkazclfhzavcufgvmbkaKcuSmbaKhLkdnamaiaLcx2fgrydbarclfydbarcwfydbaCabaeadaPawaqa3z:fjjjbTmbaPcefhPJbbbbhRJbbbbh8UJbbbbh8VJbbbbh8WJbbbbh8XJbbbbh8YkcbhXinaAaOaraXcdtfydbcdtgsfydbcdtfgKhzaHasfgvydbgQhsdnaQTmbdninazydbaLSmeazclfhzascufgsTmdxbkkazaKaQcdtfc98fydbBdbavavydbcufBdbkaXcefgXci9hmbka8AaLcK2fgzIdbhEazIdlhhazIdwh8KazIdxh5azIdzh8EazIdCh8FaYaLfce86bba8Ya8FMh8Ya8Xa8EMh8Xa8Wa5Mh8Wa8Va8KMh8Va8UahMh8UaRaEMhRamydxh8Sxbkkamc:WDf8KjjjjbaPkjoivuv99lu8Jjjjjbca9Rgo8Kjjjjbdndnalcw0mbaiydbhraeabcitfgwalcdtciVBdlawarBdbdnalcd6mbaiclfhralcufhDawcxfhwinarydbhqawcuBdbawc98faqBdbawcwfhwarclfhraDcufgDmbkkalabfhwxekcbhqaocbBdKao9cb83izaocbBdwao9cb83ibJbbjZhkJbbjZhxinadaiaqcdtfydbcK2fhDcbhwinaoczfawfgraDawfIdbgmarIdbgP:tgsaxNaPMgPUdbaoawfgrasamaP:tNarIdbMUdbawclfgwcx9hmbkJbbjZakJbbjZMgk:vhxaqcefgqal9hmbkcbhradcbcecdaoIdlgmaoIdwgP9GEgwaoIdbgsaP9GEawasam9GEgzcdtgwfhHaoczfawfIdbhmaihwalhDinaiarcdtfgqydbhOaqawydbgABdbawaOBdbawclfhwaraHaAcK2fIdbam9DfhraDcufgDmbkdndnarcv6mbavc8X9kmbaralc98f6mekaiydbhraeabcitfgwalcdtciVBdlawarBdbaiclfhralcufhDawcxfhwinarydbhqawcuBdbawc98faqBdbawcwfhwarclfhraDcufgDmbkalabfhwxekaeabcitfgwamUdbawawydlc98GazVBdlabcefaeadaiaravcefgqz:djjjbhDawawydlciGaDabcu7fcdtVBdlaDaeadaiarcdtfalar9Raqz:djjjbhwkaocaf8Kjjjjbawk;Oddvue99dninabaecitfgrydlgwcd4gDTmednawciGgqci9hmbcihqdnawcl6mbabaecitfhbcbheawhqcehkindnaiabydbgDfRbbmbcbhkadaDcK2fgwIdwalIdw:tgxaxNawIdbalIdb:tgxaxNawIdlalIdl:tgxaxNMM:rgxaoIdb9DTmbaoaxUdbavaDBdbarydlhqkabcwfhbaecefgeaqcd46mbkakceGTmikaraqciGBdlskdnabcbaDalaqcdtfIdbarIdb:tgxJbbbb9FEgwaD7aecefgDfgecitfydlabawaDfgDcitfydlVci0mbaraqBdlkabaDadaialavaoz:ejjjbax:laoIdb9Fmbkkkjlevudndnabydwgxaladcetfgm8Vebcs4alaecetfgP8Vebgscs4falaicetfgz8Vebcs4ffaD0mbakmbcbhDabydxaq6mekavawcltfgxab8Pdw83dwaxab8Pdb83dbabydbhDdnabydwgwTmbaoaDcdtfhxawhsinalaxydbcetfcFFi87ebaxclfhxascufgsmbkkabaDawfBdbabydxhxab9cb83dwababydlaxci2fBdlaP8VebhscehDcbhxkdnascztcz91cu9kmbabaxcefBdwaPax87ebaoabydbcdtfaxcdtfaeBdbkdnam8Uebcu9kmbababydwgxcefBdwamax87ebaoabydbcdtfaxcdtfadBdbkdnaz8Uebcu9kmbababydwgxcefBdwazax87ebaoabydbcdtfaxcdtfaiBdbkarabydlfabydxci2faPRbb86bbarabydlfabydxci2fcefamRbb86bbarabydlfabydxci2fcdfazRbb86bbababydxcefBdxaDk:mPrHue99eue99eue99iu8Jjjjjbc;W;Gb9Rgx8KjjjjbdndnalmbcbhmxekcbhPaxc:m;Gbfcbc;Kbz:rjjjb8Aaxcualci9UgscltascjjjjiGEcbyd;0:G:cjbHjjjjbbgzBd:m9GaxceBd;S9GaxcuascK2gHcKfalcpFFFe0Ecbyd;0:G:cjbHjjjjbbgOBd:q9GaxcdBd;S9Gdnalci6gAmbarcd4hCascdthXaOhQazhLinavaiaPcx2fgrydwaC2cdtfhKavarydlaC2cdtfhYavarydbaC2cdtfh8AcbhraLhEinaQarfgma8Aarfg3Idbg5aYarfg8EIdbg8Fa5a8F9DEg5UdbamaKarfgaIdbg8Fa5a8Fa59DEg8FUdbamcxfgma3Idbg5a8EIdbgha5ah9EEg5UdbamaaIdbgha5aha59EEg5UdbaEa8Fa5MJbbbZNUdbaEaXfhEarclfgrcx9hmbkaQcKfhQaLclfhLaPcefgPas9hmbkkaOaHfgr9cb83dbar9cb83dzar9cb83dwaxcuascx2gralc:bjjjl0Ecbyd;0:G:cjbHjjjjbbgHBdN9GaxciBd;S9GascdthgazarfhvaxcwVhPaxclVhCaHh8Jazh8KcbhLinaxcbcj;Gbz:rjjjbhEaLas2cdthadnaAmba8Khrash3inaEarydbgmc8F91cjjjj94Vam7gmcQ4cx2fg8Ea8EydwcefBdwaEamcd4cFrGcx2fg8Ea8EydbcefBdbaEamcx4cFrGcx2fgmamydlcefBdlarclfhra3cufg3mbkkazaafh8AaHaafhXcbhmcbh3cbh8EcbhainaEamfgrydbhQara3BdbarcwfgKydbhYaKaaBdbarclfgrydbhKara8EBdbaQa3fh3aYaafhaaKa8Efh8Eamcxfgmcj;Gb9hmbkdnaAmbcbhravhminamarBdbamclfhmasarcefgr9hmbkavhrashminaEa8Aarydbg3cdtfydbg8Ec8F91a8E7cd4cFrGcx2fg8Ea8Eydbg8EcefBdbaXa8Ecdtfa3Bdbarclfhramcufgmmbka8JhrashminaCa8Aarydbg3cdtfydbg8Ec8F91a8E7cx4cFrGcx2fg8Ea8Eydbg8EcefBdbava8Ecdtfa3BdbarclfhramcufgmmbkavhrashminaPa8Aarydbg3cdtfydbg8Ec8F91cjjjj94Va8E7cQ4cx2fg8Ea8Eydbg8EcefBdbaXa8Ecdtfa3Bdbarclfhramcufgmmbkka8Jagfh8Ja8Kagfh8KaLcefgLci9hmbkaEaocetgrcuaocu9kEcbyd;0:G:cjbHjjjjbbgKBd:y9GaEclBd;S9Gdndnaoal9nmbaihralhminaKarydbcetfcFFi87ebarclfhramcufgmmbxdkkaKcFearz:rjjjb8Akcbh8EaEascbyd;0:G:cjbHjjjjbbg8ABd:C9GaOaHaHascdtfaHascitfa8AascbazaKaiawaDaqakz:hjjjbdndnalci6mba8Ahrashmina8EarRbbfh8EarcefhramcufgmmbkaE9cb83iwaE9cb83ibalawc9:fgrfcufar9UgrasaDfcufaD9Ugmaram0EhYcbhmcbhra8Ehaincbh3dnarTmba8AarfRbbceSh3kamaEaiaHydbcx2fgQydbaQclfydbaQcwfydbaKabaeadamawaqa3a3ce7a8EaY9nVaaamfaY6VGz:fjjjbfhmaHclfhHaaa8AarfRbb9Rhaasarcefgr9hmbkaEydxTmeabamcltfgraE8Piw83dwaraE8Pib83dbamcefhmxekaE9cb83iwaE9cb83ibcbhmkczhrinaEc:m;Gbfarfydbcbyd;4:G:cjbH:bjjjbbarc98fgrc989hmbkkaxc;W;Gbf8Kjjjjbamk:wKDQue99iue99iul9:euw99iu8Jjjjjbc;qb9RgP8Kjjjjbaxhsaxhzdndnavax0gHmbdnavTmbcbhOaehzavhAinawaDazydbcx2fgCcwfydbcetfgX8VebhQawaCclfydbcetfgL8VebhKawaCydbcetfgC8VebhYaXce87ebaLce87ebaCce87ebaOaKcs4aYcs4faQcs4ffhOazclfhzaAcufgAmbkaehzavhAinawaDazydbcx2fgCcwfydbcetfcFFi87ebawaCclfydbcetfcFFi87ebawaCydbcetfcFFi87ebazclfhzaAcufgAmbkcehzaqhsaOaq0mekalce86bbalcefcbavcufz:rjjjb8AxekaPaiBdxaPadBdwaPaeBdlavakaqci9Ug8Aaka8Aak6EaHEgK9RhEaxaK9Rh3aKcufh5aKceth8EaKcdtgCc98fh8FavcitgOaC9Rarfc98fhaascufhhavcufhgaraOfh8JJbbjZas:Y:vh8KcbazceakaxSEg8Lcdtg8M9Rh8NJFFuuhycuh8PcbhIcbh8RinaPclfa8RcdtfydbhQaPcb8Pd:y:G:cjbg8S83i9iaPcb8Pd:q:G:cjbgR83inaPcb8Pd1:G:cjbg8U83iUaPcb8Pdj:G:cjbg8V83i8WaPa8S83iyaPaR83iaaPa8U83iKaPa8V83izaQavcdtgYfh8WcbhXinabaQaXcdtgLfydbcK2fhAcbhzinaPc8WfazfgCaAazfgOIdbg8XaCIdbg8Ya8Xa8Y9DEUdbaCczfgCaOcxfIdbg8XaCIdbg8Ya8Xa8Y9EEUdbazclfgzcx9hmbkaba8WaXcu7cdtfydbcK2fhAcbhzaPIdUh8ZaPId9ih80aPId80h81aPId9ehBaPId8Wh83aPIdnhUinaPczfazfgCaAazfgOIdbg8XaCIdbg8Ya8Xa8Y9DEUdbaCczfgCaOcxfIdbg8XaCIdbg8Ya8Xa8Y9EEUdbazclfgzcx9hmbkaraLfgza80a8Z:tg8XaUa83:tg8YNa8YaBa81:tg8ZNa8Za8XNMMUdbazaYfaPIdyaPIdK:tg8XaPIdaaPIdz:tg8YNa8YaPId8KaPIdC:tg8ZNa8Za8XNMMUdbaXcefgXav9hmbkcbh85dnaHmbcbhAaQhza8JhCavhXinawaDazydbcx2fgOcwfydbcetfgL8Vebh8WawaOclfydbcetfg858Vebh86awaOydbcetfgO8Vebh87aLce87eba85ce87ebaOce87ebaCaAa86cs4a87cs4fa8Wcs4ffgABdbazclfhzaCclfhCaXcufgXmbkavhCinawaDaQydbcx2fgzcwfydbcetfcFFi87ebawazclfydbcetfcFFi87ebawazydbcetfcFFi87ebaQclfhQaCcufgCmbka8Jh85kdndndndndndndndndndndnava8E6mba8Eax9nmeavavaK9UgzaK29Raza320mda5aE9pmqa85Th87ceh8WaEhQxwka5ag9pmDa8Eax9nmixokavaK6mea5aE9pmwcehQaEhXa85Tmixlka5ag6mlxrka5ag9pmokcbhQaghXa85mekJFFuuh8XcbhLa5hzindnazcefgCaK6mbaQavaC9RgOaK6GmbarazcdtfIdbg8YaC:YNaravaz9RcdtfaYfc94fIdbg8ZaO:YNMg80a8X9Embdndna8KaOahf:YNg81:lJbbb9p9DTmba81:OhAxekcjjjj94hAka8ZasaA2aO9R:YNh8Zdndna8Kazasf:YNg81:lJbbb9p9DTmba81:OhOxekcjjjj94hOkamasaO2aC9R:Ya8YNa8ZMNa80Mg8Ya8Xa8Ya8X9DgOEh8XaCaLaOEhLkaza8LfgzaX6mbxlkkJFFuuh8XcbhLaEhCaahAa8FhOaKhzindnazaK6mbaQaCaK6GmbaraOfIdbg8Yaz:YNaAIdbg8ZaC:YNMg80a8X9Embdndna8Ka85aOfydbgYahf:YNg81:lJbbb9p9DTmba81:Oh8Wxekcjjjj94h8Wkamasa8W2aY9R:Yg81a8YNa8Za81NMNa80Mg8Ya8Xa8Ya8X9DgYEh8XazaLaYEhLkaCa8L9RhCaAa8NfhAaOa8MfhOaza8LfgzcufaX6mbxikka85Th87cbh8WaghQkJFFuuh8XcbhLaEhCaahAa8FhOaKhzindnazazaK9UgXaK29RaXa320mbdna8WTmbaCaCaK9UgXaK29RaXa320mekaraOfIdbg8Yaz:YNaAIdbg8ZaC:YNMg80a8X9EmbazhXaChYdna87mba85aOfydbgXhYkdndna8KaYahf:YNg81:lJbbb9p9DTmba81:Oh86xekcjjjj94h86ka8Zasa862aY9R:YNh8Zdndna8KaXahf:YNg81:lJbbb9p9DTmba81:OhYxekcjjjj94hYkamasaY2aX9R:Ya8YNa8ZMNa80Mg8Ya8Xa8Ya8X9DgXEh8XazaLaXEhLkaCa8L9RhCaAa8NfhAaOa8MfhOaza8LfgzcufaQ6mbkkaLTmba8Xay9DTmba8XhyaLhIa8Rh8Pka8Rcefg8Rci9hmbkdndnaoc8X9kmba8Pcb9omeka8Acufh85cbhYindndndnavaY9RaxaYaxfav0Eg8WTmbcbhAaeaYcdtfgzhCa8WhXinawaDaCydbcx2fgOcwfydbcetfgQ8VebhbawaOclfydbcetfgL8VebhrawaOydbcetfgO8VebhKaQce87ebaLce87ebaOce87ebaAarcs4aKcs4fabcs4ffhAaCclfhCaXcufgXmbka8WhOinawaDazydbcx2fgCcwfydbcetfcFFi87ebawaCclfydbcetfcFFi87ebawaCydbcetfcFFi87ebazclfhzaOcufgOmbkaAaq0mekalaYfgzce86bbazcefcba8Wcufz:rjjjb8AxekalaYfgzce86bbazcefcba85z:rjjjb8Aa8Ah8Wka8WaYfgYav9pmdxbkkaravcdtg8WfhLdnaITmbaPclfa8PcdtfydbhzaIhCinaLazydbfcb86bbazclfhzaCcufgCmbkkdnavaI9nmbaPclfa8PcdtfydbaIcdtfhzavaI9RhCinaLazydbfce86bbazclfhzaCcufgCmbkkcbhYindnaYa8PSmbcbhzaraPclfaYcdtfydbgKa8Wz:qjjjbhCavhXaIhOinaKaOazaLaCydbgQfRbbgAEcdtfaQBdbaCclfhCaOaAfhOazaA9RcefhzaXcufgXmbkkaYcefgYci9hmbkabaeadaialaIaocefgCarawaDaqakaxamz:hjjjbabaeaIcdtgzfadazfaiazfalaIfavaI9RaCarawaDaqakaxamz:hjjjbkaPc;qbf8Kjjjjbk:Seeru8Jjjjjbc:q;ab9Rgo8Kjjjjbaoc:q8WfcFecjzz:rjjjb8AcbhrdnadTmbaehwadhDinaoarcdtfawydbgqBdbaoc:q8WfaqcFiGcdtfgkydbhxakaqBdbawclfhwaraxaq9hfhraDcufgDmbkkabaeadaoaraiavz:jjjjbaoc:q;abf8Kjjjjbk;Sqloud99euD998Jjjjjbc:W;ab9Rgr8KjjjjbdndnadTmbaocd4hwcbhDcbhqindnavaeclfydbaw2cdtfgkIdbavaeydbaw2cdtfgxIdbgm:tgPavaecwfydbaw2cdtfgsIdlaxIdlgz:tgHNakIdlaz:tgOasIdbam:tgAN:tgCaCNaOasIdwaxIdwgX:tgQNakIdwaX:tgOaHN:tgHaHNaOaANaPaQN:tgPaPNMMgOJbbbb9Bmbarc8WfaDcltfgkaCaO:rgO:vgCUdwakaPaO:vgPUdlakaHaO:vgHUdbakaCaXNaHamNazaPNMM:mUdxaDcefhDkaecxfheaqcifgqad6mbkab9cb83dyab9cb83daab9cb83dKab9cb83dzab9cb83dwab9cb83dbaDTmearcbBd8Sar9cb83iKar9cb83izarczfavalaoarc8Sfcbcraiz:kjjjbarIdKhQarIdChLarIdzhKar9cb83iwar9cb83ibararc8WfaDczarc8Sfcbcicbz:kjjjbJbbbbhmdnarIdwgzazNarIdbgHaHNarIdlgXaXNMMgCJbbbb9BmbJbbjZaC:r:vhmkazamNhCaXamNhXaHamNhHJbbjZhmarc8WfheaDhvinaecwfIdbaCNaeIdbaHNaXaeclfIdbNMMgzamazam9DEhmaeczfheavcufgvmbkabaQUdwabaLUdlabaKUdbabarId3UdxdndnamJ;n;m;m899FmbJbbbbhzarc8WfheinaecxfIdbaQaecwfIdbgPNaKaeIdbgONaLaeclfIdbgANMMMaCaPNaHaONaXaANMM:vgPazaPaz9EEhzaeczfheaDcufgDmbkabaCUd8KabaXUdaabaHUd3abaQaCazN:tUdKabaLaXazN:tUdCabaKaHazN:tUdzabJbbjZamamN:t:rgmUdydndnaCJbbj:;aCJbbj:;9GEgzJbbjZazJbbjZ9FEJbb;:9cNJbbbZJbbb:;aCJbbbb9GEMgz:lJbbb9p9DTmbaz:Ohexekcjjjj94hekabae86b8UdndnaXJbbj:;aXJbbj:;9GEgzJbbjZazJbbjZ9FEJbb;:9cNJbbbZJbbb:;aXJbbbb9GEMgz:lJbbb9p9DTmbaz:Ohvxekcjjjj94hvkabav86bRdndnaHJbbj:;aHJbbj:;9GEgzJbbjZazJbbjZ9FEJbb;:9cNJbbbZJbbb:;aHJbbbb9GEMgz:lJbbb9p9DTmbaz:Ohwxekcjjjj94hwkabaw86b8SdndnaecKtcK91:YJbb;:9c:vaC:t:lavcKtcK91:YJbb;:9c:vaX:t:lawcKtcK91:YJbb;:9c:vaH:t:lamMMMJbb;:9cNJbbjZMgm:lJbbb9p9DTmbam:Ohexekcjjjj94hekaecFbaecFb9iEhexekabcjjj;8iBdycFbhekabae86b8Vxekab9cb83dyab9cb83daab9cb83dKab9cb83dzab9cb83dwab9cb83dbkarc:W;abf8Kjjjjbk;7woDuo99eue99euv998Jjjjjbcje9Rgw8Kjjjjbawc;abfcbaocdtgDz:rjjjb8Aawc;GbfcbaDz:rjjjb8AawcafhDawhqaohkinaqcFFF97BdbaDcFFF;7rBdbaqclfhqaDclfhDakcufgkmbkavcd4hxaicd4hmdnadTmbaocx2hPcbhsinashzdnarTmbarascdtfydbhzkaeazam2cdtfgDIdwhHaDIdlhOaDIdbhAalazax2cdtfIdbhCcbhDawcafhqawc;Gbfhvawhkawc;abfhiinaCaDc:O:G:cjbfIdbaHNaDc:G:G:cjbfIdbaANaDc:K:G:cjbfIdbaONMMgXMhQazhLdnaXaC:tgXaqIdbgK9DgYmbavydbhLkavaLBdbazhLdnaQakIdbg8A9EmbaiydbhLa8AhQkaiaLBdbakaQUdbaqaXaKaYEUdbaiclfhiakclfhkavclfhvaqclfhqaPaDcxfgD9hmbkascefgsad9hmbkkJbbbbhQcbhLawc;GbfhDawc;abfhqcbhkinalaqydbgvax2cdtfIdbalaDydbgiax2cdtfIdbaeavam2cdtfgvIdwaeaiam2cdtfgiIdw:tgCaCNavIdbaiIdb:tgCaCNavIdlaiIdl:tgCaCNMM:rMMgCaQaCaQ9EgvEhQakaLavEhLaqclfhqaDclfhDaoakcefgk9hmbkJbbbbhCdnaeawc;abfaLcdtgqfydbgkam2cdtfgDIdwaeawc;Gbfaqfydbgvam2cdtfgqIdwgH:tgXaXNaDIdbaqIdbgA:tg8Aa8ANaDIdlaqIdlgE:tgOaONMMgKJbbbb9ETmbaK:rgCalakax2cdtfIdbMalavax2cdtfIdb:taCaCM:vhCkaQJbbbZNhKaXaCNaHMhHaOaCNaEMhOa8AaCNaAMhAdnadTmbcbhqarhkinaqhDdnarTmbakydbhDkdnalaDax2cdtfIdbg3aeaDam2cdtfgDIdwaH:tgQaQNaDIdbaA:tgCaCNaDIdlaO:tgXaXNMMg5:rgEMg8EaK9ETmbJbbbbh8Adna5Jbbbb9ETmba8EaK:taEaEM:vh8Aka8AaQNaHMhHa8AaXNaOMhOa8AaCNaAMhAa3aKaEMMJbbbZNhKkakclfhkadaqcefgq9hmbkkabaKUdxabaHUdwabaOUdlabaAUdbawcjef8Kjjjjbk:reevu8Jjjjjbcj8W9Rgr8Kjjjjbaici2hwcbhDdnaiTmbarhiawhqinaiaeadRbbgkcdtfydbBdbaDakcefgkaDak0EhDaiclfhiadcefhdaqcufgqmbkkabarawaeaDalaoz:jjjjbarcj8Wf8Kjjjjbk:Eeeeu8Jjjjjbca9Rgo8Kjjjjbab9cb83dyab9cb83daab9cb83dKab9cb83dzab9cb83dwab9cb83dbdnadTmbaocbBd3ao9cb83iwao9cb83ibaoaeadaialaoc3falEavcbalEcrcbz:kjjjbabao8Pib83dbabao8Piw83dwkaocaf8Kjjjjbk::meQu8Jjjjjbcjz9Rgv8KjjjjbcbhoavcjPfcbaez:rjjjb8Aavcjxfcbaez:rjjjb8AdnaiTmbadhoaihrinavcjxfaoRbbfgwawRbbcef86bbavcjxfaocefRbbfgwawRbbcef86bbavcjxfaocdfRbbfgwawRbbcef86bbaocifhoarcufgrmbkcbhDcjehoadhqcehkindndnalTmbcbhxcuhmaqhrakhwcuhPinawcufamaoavcjPfarcefRbbgsfRbb9RcFeGgzci6aoavcjPfarRbbgHfRbb9RcFeGgOci6faoavcjPfarcdfRbbgAfRbb9RcFeGgCci6fgXcOtaOcFr7azaCf9RcwtVavcjxfaAfRbbgzavcjxfaHfRbbgHavcjxfasfRbbgsaHas6Egsazas6EcFe7VgsaP9kgzEhmaXcd6gHaxcefgOal9iVce9hmdasaPazEhPaxaOaHEhxarcifhrawai6hsawcefhwasmbxdkkcuhmaqhrakhwcuhxinawcufamaoavcjPfarcefRbbfRbb9RcFeGci6aoavcjPfarRbbfRbb9RcFeGci6faoavcjPfarcdfRbbfRbb9RcFeGci6fgPax9kgsEhmaPce0meaPaxasEhxarcifhrawai6hPawcefhwaPmbkkadamci2fgrcdfRbbhwarcefRbbhxarRbbhPadaDci2fgrcifaramaD9Rci2zNjjjb8AaPavcjPffaocefgo86bbaPavcjxffgmamRbbcuf86bbaxavcjPffao86bbaxavcjxffgmamRbbcuf86bbarcdfaw86bbarcefax86bbaraP86bbawavcjPffao86bbawavcjxffgrarRbbcuf86bbaqcifhqakcefhkaDcefgDai9hmbkcbhzdnalcb9mmbcbhsavcjPfcbaez:rjjjb8Aadcvfhlinadasci2fgxcefgDRbbhoaxcdfgqRbbhrdndnavcjPfaxRbbgmfRbbmbavcjPfarfRbbhwdndndnavcjPfaofRbbTmbawcFeGTmexikawcFeGmdascefgAai9pmdasc980mdascifhQcbhLarcFeGhCamcFeGhXalhwcbhKcbhYinawcufRbbhPawRbbhOcehkdndnawc9:fRbbgHao9hmbaPcFeGamSmekdnaPcFeGao9hmbaOcFeGamSmekaHamSaOcFeGaoSGhkkceh8AaYceGhYdndnaHar9hmbaPcFeGaoSmekdnaPcFeGar9hmbaOcFeGaoSmekaHaoSaOcFeGarSGh8AkakaYVhYaLaHcFeGgHaXSaPcFeGgPaCSGaPaXSaOcFeGgPaCSGVaHaCSaPaXSGVVhLa8AaKceGVhKdnaAcefgPai9pmbawcifhwaAaQ6hHaPhAaHmekkaYTmeaKmekarhwaohPaohHarhOamhrxdkdnaYTaLVceGTmbaYaKTVaLVceGmekamhwarhParhHamhOaohrxekaohwamhPamhHaohOkavcjPfarfce86bbavcjPfawfce86bbaxaH86bbaqar86bbaDaO86bbavcjPfaPfce86bbalcifhlascefgsai9hmbkkavcFeaecetz:rjjjbhwaici2hrindnawadRbbgmcetfgx8Uebgocu9kmbaxaz87ebawcjlfazcdtfabamcdtfydbBdbazhoazcefhzkadao86bbadcefhdarcufgrmbkazcdthokabavcjlfaoz:qjjjb8Aavcjzf8KjjjjbkObabaiaeadcbz:njjjbk9teiucbcbyd;8:G:cjbgeabcifc98GfgbBd;8:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabk9teiucbcbyd;8:G:cjbgeabcrfc94GfgbBd;8:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikTeeucbabcbyd;8:G:cjbge9Rcifc98GaefgbBd;8:G:cjbdnabZbcztge9nmbabae9RcFFifcz4nb8Akk:3qeludndnadch6mbadTmeabaead;8qbbabskabaeSmbdnaeadabfgi9Rcbadcet9R0mbadTmeabaead;8qbbabskaeab7ciGhldndndnabae9pmbdnalTmbadhvabhixikdnabciGmbadhvabhixdkadTmiabaeRbb86bbadcufhvdnabcefgiciGmbaecefhexdkavTmiabaeRbe86beadc9:fhvdnabcdfgiciGmbaecdfhexdkavTmiabaeRbd86bdadc99fhvdnabcifgiciGmbaecifhexdkavTmiabaeRbi86biabclfhiaeclfheadc98fhvxekdnalmbdnaiciGTmbadTmlabadcufgifglaeaifRbb86bbdnalciGmbaihdxekaiTmlabadc9:fgifglaeaifRbb86bbdnalciGmbaihdxekaiTmlabadc99fgifglaeaifRbb86bbdnalciGmbaihdxekaiTmlabadc98fgdfaeadfRbb86bbkadcl6mbdnadc98fgocxGcxSmbaocd4cefciGhiaec98fhlabc98fhvinavadfaladfydbBdbadc98fhdaicufgimbkkaocx6mbaec9Wfhvabc9WfhoinaoadfgicxfavadfglcxfydbBdbaicwfalcwfydbBdbaiclfalclfydbBdbaialydbBdbadc9Wfgdci0mbkkadTmdadhidnadciGglTmbaecufhvabcufhoadhiinaoaifavaifRbb86bbaicufhialcufglmbkkadcl6mdaec98fhlabc98fhvinavaifgecifalaifgdcifRbb86bbaecdfadcdfRbb86bbaecefadcefRbb86bbaeadRbb86bbaic98fgimbxikkavcl6mbdnavc98fglc3Gc3Smbavalcd4cefcrGgdcdt9RhvinaiaeydbBdbaeclfheaiclfhiadcufgdmbkkalc36mbinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaiczfaeczfydbBdbaicCfaecCfydbBdbaicKfaecKfydbBdbaic3faec3fydbBdbaecafheaicafhiavc9Gfgvci0mbkkavTmbdndnavcrGgdmbavhlxekavc94GhlinaiaeRbb86bbaicefhiaecefheadcufgdmbkkavcw6mbinaiaeRbb86bbaicefaecefRbb86bbaicdfaecdfRbb86bbaicifaecifRbb86bbaiclfaeclfRbb86bbaicvfaecvfRbb86bbaicofaecofRbb86bbaicrfaecrfRbb86bbaicwfhiaecwfhealc94fglmbkkabkk:pedbcj:GdktFFuuFFuuFFuubbbbFFuFFFuFFFuFbbbbbbjZbbbbbbbbbbbbbbjZbbbbbbbbbbbbbbjZ86;nAZ86;nAZ86;nAZ86;nA:;86;nAZ86;nAZ86;nAZ86;nA:;86;nAZ86;nAZ86;nAZ86;nA:;bc;0:Gdkxebbbdbbbj:qbb";
      var wasmpack = new Uint8Array([
        32,
        0,
        65,
        2,
        1,
        106,
        34,
        33,
        3,
        128,
        11,
        4,
        13,
        64,
        6,
        253,
        10,
        7,
        15,
        116,
        127,
        5,
        8,
        12,
        40,
        16,
        19,
        54,
        20,
        9,
        27,
        255,
        113,
        17,
        42,
        67,
        24,
        23,
        146,
        148,
        18,
        14,
        22,
        45,
        70,
        69,
        56,
        114,
        101,
        21,
        25,
        63,
        75,
        136,
        108,
        28,
        118,
        29,
        73,
        115
      ]);
      if (typeof WebAssembly !== "object") {
        return {
          supported: false
        };
      }
      var instance;
      var ready = WebAssembly.instantiate(unpack(wasm), {}).then(function(result) {
        instance = result.instance;
        instance.exports.__wasm_call_ctors();
      });
      function unpack(data) {
        var result = new Uint8Array(data.length);
        for (var i = 0; i < data.length; ++i) {
          var ch = data.charCodeAt(i);
          result[i] = ch > 96 ? ch - 97 : ch > 64 ? ch - 39 : ch + 4;
        }
        var write = 0;
        for (var i = 0; i < data.length; ++i) {
          result[write++] = result[i] < 60 ? wasmpack[result[i]] : (result[i] - 60) * 64 + result[++i];
        }
        return result.buffer.slice(0, write);
      }
      function assert(cond) {
        if (!cond) {
          throw new Error("Assertion failed");
        }
      }
      function bytes(view) {
        return new Uint8Array(view.buffer, view.byteOffset, view.byteLength);
      }
      var BOUNDS_SIZE = 48;
      var MESHLET_SIZE = 16;
      function extractMeshlet(buffers, index) {
        var vertex_offset = buffers.meshlets[index * 4 + 0];
        var triangle_offset = buffers.meshlets[index * 4 + 1];
        var vertex_count = buffers.meshlets[index * 4 + 2];
        var triangle_count = buffers.meshlets[index * 4 + 3];
        return {
          vertices: buffers.vertices.subarray(vertex_offset, vertex_offset + vertex_count),
          triangles: buffers.triangles.subarray(triangle_offset, triangle_offset + triangle_count * 3)
        };
      }
      function buildMeshlets(fun, indices, vertex_positions, vertex_count, vertex_positions_stride, max_vertices, min_triangles, max_triangles, parama, paramb) {
        var sbrk = instance.exports.sbrk;
        var max_meshlets = instance.exports.meshopt_buildMeshletsBound(indices.length, max_vertices, min_triangles);
        var meshletsp = sbrk(max_meshlets * MESHLET_SIZE);
        var meshlet_verticesp = sbrk(indices.length * 4);
        var meshlet_trianglesp = sbrk(indices.length);
        var indicesp = sbrk(indices.byteLength);
        var verticesp = sbrk(vertex_positions.byteLength);
        var heap = new Uint8Array(instance.exports.memory.buffer);
        heap.set(bytes(indices), indicesp);
        heap.set(bytes(vertex_positions), verticesp);
        var count = fun(
          meshletsp,
          meshlet_verticesp,
          meshlet_trianglesp,
          indicesp,
          indices.length,
          verticesp,
          vertex_count,
          vertex_positions_stride,
          max_vertices,
          min_triangles,
          max_triangles,
          parama,
          paramb
        );
        heap = new Uint8Array(instance.exports.memory.buffer);
        var meshletBytes = heap.subarray(meshletsp, meshletsp + count * MESHLET_SIZE);
        var meshlets = new Uint32Array(meshletBytes.buffer, meshletBytes.byteOffset, meshletBytes.byteLength / 4).slice();
        for (var i = 0; i < count; ++i) {
          var vertex_offset = meshlets[i * 4 + 0];
          var triangle_offset = meshlets[i * 4 + 1];
          var vertex_count = meshlets[i * 4 + 2];
          var triangle_count = meshlets[i * 4 + 3];
          instance.exports.meshopt_optimizeMeshlet(
            meshlet_verticesp + vertex_offset * 4,
            meshlet_trianglesp + triangle_offset,
            triangle_count,
            vertex_count
          );
        }
        var used_vertices = count ? meshlets[(count - 1) * 4 + 0] + meshlets[(count - 1) * 4 + 2] : 0;
        var used_triangles = count ? meshlets[(count - 1) * 4 + 1] + meshlets[(count - 1) * 4 + 3] * 3 : 0;
        var result = {
          meshlets,
          vertices: new Uint32Array(heap.buffer, meshlet_verticesp, used_vertices).slice(),
          triangles: new Uint8Array(heap.buffer, meshlet_trianglesp, used_triangles).slice(),
          meshletCount: count
        };
        sbrk(meshletsp - sbrk(0));
        return result;
      }
      function extractBounds(boundsp) {
        var bounds_floats = new Float32Array(instance.exports.memory.buffer, boundsp, BOUNDS_SIZE / 4);
        return {
          centerX: bounds_floats[0],
          centerY: bounds_floats[1],
          centerZ: bounds_floats[2],
          radius: bounds_floats[3],
          coneApexX: bounds_floats[4],
          coneApexY: bounds_floats[5],
          coneApexZ: bounds_floats[6],
          coneAxisX: bounds_floats[7],
          coneAxisY: bounds_floats[8],
          coneAxisZ: bounds_floats[9],
          coneCutoff: bounds_floats[10]
        };
      }
      function computeMeshletBounds(buffers, vertex_positions, vertex_count, vertex_positions_stride) {
        var sbrk = instance.exports.sbrk;
        var results = [];
        var verticesp = sbrk(vertex_positions.byteLength);
        var meshlet_verticesp = sbrk(buffers.vertices.byteLength);
        var meshlet_trianglesp = sbrk(buffers.triangles.byteLength);
        var resultp = sbrk(BOUNDS_SIZE);
        var heap = new Uint8Array(instance.exports.memory.buffer);
        heap.set(bytes(vertex_positions), verticesp);
        heap.set(bytes(buffers.vertices), meshlet_verticesp);
        heap.set(bytes(buffers.triangles), meshlet_trianglesp);
        for (var i = 0; i < buffers.meshletCount; ++i) {
          var vertex_offset = buffers.meshlets[i * 4 + 0];
          var triangle_offset = buffers.meshlets[i * 4 + 1];
          var triangle_count = buffers.meshlets[i * 4 + 3];
          instance.exports.meshopt_computeMeshletBounds(
            resultp,
            meshlet_verticesp + vertex_offset * 4,
            meshlet_trianglesp + triangle_offset,
            triangle_count,
            verticesp,
            vertex_count,
            vertex_positions_stride
          );
          results.push(extractBounds(resultp));
        }
        sbrk(verticesp - sbrk(0));
        return results;
      }
      function computeClusterBounds(indices, vertex_positions, vertex_count, vertex_positions_stride) {
        var sbrk = instance.exports.sbrk;
        var resultp = sbrk(BOUNDS_SIZE);
        var indicesp = sbrk(indices.byteLength);
        var verticesp = sbrk(vertex_positions.byteLength);
        var heap = new Uint8Array(instance.exports.memory.buffer);
        heap.set(bytes(indices), indicesp);
        heap.set(bytes(vertex_positions), verticesp);
        instance.exports.meshopt_computeClusterBounds(resultp, indicesp, indices.length, verticesp, vertex_count, vertex_positions_stride);
        var result = extractBounds(resultp);
        sbrk(resultp - sbrk(0));
        return result;
      }
      function computeSphereBounds(positions, count, positions_stride, radii, radii_stride) {
        var sbrk = instance.exports.sbrk;
        var resultp = sbrk(BOUNDS_SIZE);
        var positionsp = sbrk(positions.byteLength);
        var radiip = radii ? sbrk(radii.byteLength) : 0;
        var heap = new Uint8Array(instance.exports.memory.buffer);
        heap.set(bytes(positions), positionsp);
        if (radii) {
          heap.set(bytes(radii), radiip);
        }
        instance.exports.meshopt_computeSphereBounds(resultp, positionsp, count, positions_stride, radiip, radii ? radii_stride : 0);
        var result = extractBounds(resultp);
        sbrk(resultp - sbrk(0));
        return result;
      }
      return {
        ready,
        supported: true,
        buildMeshlets: function(indices, vertex_positions, vertex_positions_stride, max_vertices, max_triangles, cone_weight) {
          assert(indices.length % 3 == 0);
          assert(vertex_positions instanceof Float32Array);
          assert(vertex_positions.length % vertex_positions_stride == 0);
          assert(vertex_positions_stride >= 3);
          assert(max_vertices >= 3 && max_vertices <= 256);
          assert(max_triangles >= 1 && max_triangles <= 512);
          cone_weight = cone_weight || 0;
          var indices32 = indices.BYTES_PER_ELEMENT == 4 ? indices : new Uint32Array(indices);
          return buildMeshlets(
            instance.exports.meshopt_buildMeshletsFlex,
            indices32,
            vertex_positions,
            vertex_positions.length / vertex_positions_stride,
            vertex_positions_stride * 4,
            max_vertices,
            max_triangles,
            max_triangles,
            cone_weight,
            0
          );
        },
        buildMeshletsFlex: function(indices, vertex_positions, vertex_positions_stride, max_vertices, min_triangles, max_triangles, cone_weight, split_factor) {
          assert(indices.length % 3 == 0);
          assert(vertex_positions instanceof Float32Array);
          assert(vertex_positions.length % vertex_positions_stride == 0);
          assert(vertex_positions_stride >= 3);
          assert(max_vertices >= 3 && max_vertices <= 256);
          assert(min_triangles >= 1 && max_triangles <= 512);
          assert(min_triangles <= max_triangles);
          cone_weight = cone_weight || 0;
          split_factor = split_factor || 0;
          var indices32 = indices.BYTES_PER_ELEMENT == 4 ? indices : new Uint32Array(indices);
          return buildMeshlets(
            instance.exports.meshopt_buildMeshletsFlex,
            indices32,
            vertex_positions,
            vertex_positions.length / vertex_positions_stride,
            vertex_positions_stride * 4,
            max_vertices,
            min_triangles,
            max_triangles,
            cone_weight,
            split_factor
          );
        },
        buildMeshletsSpatial: function(indices, vertex_positions, vertex_positions_stride, max_vertices, min_triangles, max_triangles, fill_weight) {
          assert(indices.length % 3 == 0);
          assert(vertex_positions instanceof Float32Array);
          assert(vertex_positions.length % vertex_positions_stride == 0);
          assert(vertex_positions_stride >= 3);
          assert(max_vertices >= 3 && max_vertices <= 256);
          assert(min_triangles >= 1 && max_triangles <= 512);
          assert(min_triangles <= max_triangles);
          fill_weight = fill_weight || 0;
          var indices32 = indices.BYTES_PER_ELEMENT == 4 ? indices : new Uint32Array(indices);
          return buildMeshlets(
            instance.exports.meshopt_buildMeshletsSpatial,
            indices32,
            vertex_positions,
            vertex_positions.length / vertex_positions_stride,
            vertex_positions_stride * 4,
            max_vertices,
            min_triangles,
            max_triangles,
            fill_weight
          );
        },
        extractMeshlet: function(buffers, index) {
          assert(index >= 0 && index < buffers.meshletCount);
          return extractMeshlet(buffers, index);
        },
        computeClusterBounds: function(indices, vertex_positions, vertex_positions_stride) {
          assert(indices.length % 3 == 0);
          assert(indices.length / 3 <= 512);
          assert(vertex_positions instanceof Float32Array);
          assert(vertex_positions.length % vertex_positions_stride == 0);
          assert(vertex_positions_stride >= 3);
          var indices32 = indices.BYTES_PER_ELEMENT == 4 ? indices : new Uint32Array(indices);
          return computeClusterBounds(indices32, vertex_positions, vertex_positions.length / vertex_positions_stride, vertex_positions_stride * 4);
        },
        computeMeshletBounds: function(buffers, vertex_positions, vertex_positions_stride) {
          assert(vertex_positions instanceof Float32Array);
          assert(vertex_positions.length % vertex_positions_stride == 0);
          assert(vertex_positions_stride >= 3);
          return computeMeshletBounds(buffers, vertex_positions, vertex_positions.length / vertex_positions_stride, vertex_positions_stride * 4);
        },
        computeSphereBounds: function(positions, positions_stride, radii, radii_stride) {
          assert(positions instanceof Float32Array);
          assert(positions.length % positions_stride == 0);
          assert(positions_stride >= 3);
          assert(!radii || radii instanceof Float32Array);
          assert(!radii || radii.length % radii_stride == 0);
          assert(!radii || radii_stride >= 1);
          assert(!radii || positions.length / positions_stride == radii.length / radii_stride);
          radii_stride = radii_stride || 0;
          return computeSphereBounds(positions, positions.length / positions_stride, positions_stride * 4, radii, radii_stride * 4);
        }
      };
    })();
  }
});

// node_modules/meshoptimizer/meshopt_tangents.js
var MeshoptTangents;
var init_meshopt_tangents = __esm({
  "node_modules/meshoptimizer/meshopt_tangents.js"() {
    MeshoptTangents = (function() {
      var wasm = "b9H79Tebbbe9vx9Geueu9Geub9Gbb9Gkuuuuuuuuuuub9Gouuuuuub9Gwuuuuuu9999b9Giuuueu9Ge98e999Gvuuuuueu9Gd99ueu9Ge99e999Gd98ue98isPdilvboberrwDqklve9Weiiviebeoweuecj:Gdkr9Avo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bbK9TW79O9V9Wt9F9NW9UWV9HtW9u9H9U9NW9Ut7beL9TW79O9V9Wt9F9NW9UWV9HtW9o9VV9T9H27bil79IV9RblDwebcekdorq;X9PPdbk;e8EvHuw99euv99wu8Jjjjjbc;Wb9Rgk8Kjjjjbakcxfcbc;Kbz:fjjjb8AakcualcdtalcFFFFi0Ecbyd:W:2:cjbHjjjjbbgxBdxakceBd2adci9Uhmalcd4alfhPcehsinasgzcethsazaP6mbkakcuazcdtgsazcFFFFi0Ecbyd:W:2:cjbHjjjjbbgPBdzakcdBd2aPcFeasz:fjjjbhHaDcd4hOarcd4hAavcd4hCdnalTmbazcufhrcbhvindndnaHcbaiavaC2cdtfgzydlgDaDcjjjj94SEgPcH4cbaoavaA2cdtfgsydlgXcs4aXcjjjj94SE7aP7c:F:b:DD2cbazydbgQaQcjjjj94SEgPcH4cbasydbgLcs4aLcjjjj94SE7aP7c;D;O:B8J27cbazydwgKaKcjjjj94SEgzcH4cbasydwgYcs4aYcjjjj94SE7az7c:3F;N8N27awavaO2cdtfgzydlg8AazydbgE7cFFFFrGgzcm4az7c:fjjK27arGgPcdtfgzydbgscuSmba8A::h3aE::h5aY::h8EaX::h8FaL::haaK::hhaD::hgaQ::h8JcehDinaDhzdnaiasaC2cdtfgDIdba8J9CmbaDIdlag9CmbaDIdwah9CmbaoasaA2cdtfgDIdbaa9CmbaDIdla8F9CmbaDIdwa8E9CmbawasaO2cdtfgDIdba59CmbaDIdla39BmikazcefhDaHaPazfarGgPcdtfgzydbgscu9hmbkkazavBdbavhskaxavcdtfasBdbavcefgval9hmbkkcbhPaHcbyd:0:2:cjbH:bjjjbbakceBd2ak9cb83ibakaeadaxalakcxfz:cjjjbcuamcltadcFFFFd0Ecbyd:W:2:cjbHjjjjbbh8Kakcxfakyd2gKcdtfa8KBdbakaKcefgYBd2dnadci6mbaehsa8KhzamhvindndnaeTmbascwfydbhDasclfydbhHasydbhrxekaPcdfhDaPcefhHaPhrkJbbbbh8JJbbbbJbbbbJbbbbJbbbbJbbjZJbbj:;awaHaO2cdtfgXIdbawaraO2cdtfgQIdbga:tawaDaO2cdtfgLIdlaQIdlgh:tggNaXIdlah:tghaLIdbaa:tN:tgaJbbbb9EEaaJbbbb9BEg5aiaraC2cdtfgrIdwgaaiaHaC2cdtfgHIdwg39BEa5arIdlg8FaHIdlg8L9BEa5arIdbg8EaHIdbg8M9BEg5aaaiaDaC2cdtfgDIdwg8N9BEa5a8FaDIdlgy9BEa5a8EaDIdbg8P9BEg5a3a8N9BEa5a8Lay9BEa5a8Ma8P9BEh5dnaga3aa:tNaha8Naa:tN:tgaaaNaga8Ma8E:tNaha8Pa8E:tN:tg8Ea8ENaga8La8F:tNahaya8F:tN:tggagNMMghJbbbb9Bmba5ah:r:vh8Jkazcxfa5Udbazcwfaaa8JNUdbazclfaga8JNUdbaza8Ea8JNUdbascxfhsazczfhzaPcifhPavcufgvmbkkcbhzakcxfaYcdtfcuadcdtadcFFFFi0Ecbyd:W:2:cjbHjjjjbbgDBdbakaKcdfgPBd2dnadTmbaDhsinasazBdbasclfhsadazcefgz9hmbkkakcxfaPcdtfcuamcdtadcFFFF970Ecbyd:W:2:cjbHjjjjbbgvBdbakaKcifgzBd2akcxfazcdtfamcbyd:W:2:cjbHjjjjbbgYBdbakaKclfBd2dnadci6mba8KcxfhsavhPcbhzinaPazBdbaYazfcdcbasIdbg8JJbbbb9DEa8JJbbbb9EV86bbaPclfhPasczfhsamazcefgz9hmbkkdnalTmbcbhIakydlh8Rakydbh8SinaIcdthzdna8SaIcefgIcdtfydbgsa8SazfydbgzSmbasaz9RhQa8RazcdtfhLcbhRinaLaRcdtfg8Uydbgzcd4g8Vci2g8WazciGcdtgsyd:e:G:cjbfhza8Wasydj:G:cjbfhsdnaeTmbaeazcdtfydbhzaeascdtfydbhskdnaRcefgRaQ9pmbaxazcdtfydbhKaxascdtfydbhEaYa8Vfh8Aava8Vcdtfh8XaRhwinaLawcdtfgXydbgzcd4gsci2gOazciGcdtgzyd:e:G:cjbfhPaOazydj:G:cjbfhzdnaeTmbaeaPcdtfydbhPaeazcdtfydbhzkdndnaxazcdtfydbaKSmbaxaPcdtfydbaE9hmekaYasfRbbgza8ARbbgPVciSmbdnazaPGmba8VhPdna8Va8XydbgzSmba8XhHinaHavazgPcdtfgrydbgzBdbarhHaPaz9hmbkkdnasavascdtfgHydbgzSmbinaHavazgscdtfgrydbgzBdbarhHasaz9hmbkkaPasSmbaYasfgHRbbaYaPfgzRbbVciSmeavascdtfaPBdbazazRbbaHRbbV86bbkdna8UydbciGa8WfgsaDascdtfgPydbgzSmbinaPaDazgscdtfgHydbgzBdbaHhPasaz9hmbkkdnaXydbciGaOfgPaDaPcdtfgHydbgzSmbinaHaDazgPcdtfgrydbgzBdbarhHaPaz9hmbkkasaPSmbaDaPcdtfasBdbkawcefgwaQ9hmbkkaRaQ9hmbkkaIal9hmbkkdnadTmbcbhrinarhsdnaraDarcdtfgwydbgzSmbawhPinaPaDazgscdtfgHydbgzBdbaHhPasaz9hmbkkawasBdbarcefgrad9hmbkcbh8Vabcbadcltz:fjjjbhQdnadci6mbaqceGhKaDhLaeh8Acbh8Windna8Ka8WcltfgPIdxJbbbb9Bmbaea8Wci2gEcdtfhXcbhsa8VhwinaQaLasfydbcltfhzdndnaeTmba8AasfydbhHaXasc:e:G:cjbfydbcdtfydbhOaXascj:G:cjbfydbcdtfydbhxxekasc:e:G:cjbfydbaEfhOascj:G:cjbfydbaEfhxawhHkazaPIdbghaoaHaA2cdtfgrIdbg8JaPIdwg8EarIdwggNaha8JNaPIdlg5arIdlghNMMgaN:tg8FJbbbbJbbjZa8EagaaN:tg8Ea8ENa8Fa8FNa5ahaaN:tgaaaNMMg8F:r:va8FJbbbb9BEJ;As6nJbbjZaiaxaC2cdtfgrIdwaiaHaC2cdtfgHIdwg3:tg8Faga8FagNarIdbaHIdbg8L:tg8Ma8JNaharIdlaHIdlg8N:tgyNMMg8FN:tg5aiaOaC2cdtfgHIdwa3:tg3aga3agNaHIdba8L:tg8Pa8JNahaHIdla8N:tg8NNMMg3N:tggNa8Ma8Ja8FN:tg8La8Pa8Ja3N:tg8JNayaha8FN:tg8Fa8Naha3N:tghNMMJbbbbJbbjZa5a5Na8La8LNa8Fa8FNMMagagNa8Ja8JNahahNMMNg8J:rgg:va8JJbbbb9BENgh:lg8Ja8JJbbjZ9EEg8Ja8JJ7;A9s89NJ:L9t9s::MNJ;ob;jZMJbbjZa8J:t:rNg8J:ta8JahJbbbb9DENg8Jaga8JNaKEg8JNazIdbMUdbazaaa8JNazIdlMUdlaza8Ea8JNazIdwMUdwawcefhwasclfgscx9hmbkkaLcxfhLa8Acxfh8Aa8Vcifh8Va8Wcefg8Wam9hmbkcbhrinarhsdnaravarcdtfgPydbgzSmbinaPavazgscdtfgHydbgzBdbaHhPasaz9hmbkkaQarc8W2fgzc3fJbbjZJbbj:;aYasfRbbceGEg8JUdbazc8Sfa8JUdbaza8JUdxarcefgram9hmbkkaqcdGhvcbhsaDhPaQhzindnasaPydb9hmbdndnazcwfgHIdbg8Ja8JNazIdbggagNazclfgrIdbghahNMMgaJbbbb9BmbaHa8JJbbjZaa:r:vgaNUdbarahaaNUdbazagaaNg8JUdbxekaHa8JJbbbbNUdbarahJbbbbNUdbazagJbbbbNg8JUdba8JJbbjZavEh8Jkaza8JUdbkaPclfhPazczfhzadascefgs9hmbkcbhzaQhsindnazaDydbgPSmbasaQaPcltfgPydwBdwasaP8Pdb83dbkaDclfhDasczfhsadazcefgz9hmbkkdnakyd2gsTmbascdtakcxffc98fhzinazydbcbyd:0:2:cjbH:bjjjbbazc98fhzascufgsmbkkakc;Wbf8Kjjjjbk;:levucualcefgocdtaocFFFFi0Ecbyd:W:2:cjbHjjjjbbhoavavyd9GgrcdtfaoBdbavarcefBd9GabaoBdbcuadcdtadcFFFFi0Ecbyd:W:2:cjbHjjjjbbhoavavyd9GgrcdtfaoBdbavarcefBd9GabaoBdlabydbclfcbalcdtz:fjjjbhoadci9UhwdnadTmbdnaeTmbaehvadhrinaoaiavydbcdtfydbcdtfgDaDydbcefBdbavclfhvarcufgrmbxdkkadhraihvinaoavydbcdtfgDaDydbcefBdbavclfhvarcufgrmbkkdnalTmbcbhraohvinavydbhDavarBdbavclfhvaDarfhralcufglmbkkdnadci6mbabydlhrcbhlcdhvindndnaeTmbaiaealfgqydbcdtfhDaiaqcwfydbcdtfhdaiaqclfydbcdtfhqxekaialfgDcwfhdaDclfhqkadydbhdaqydbhqaoaDydbcdtfgDaDydbgDcefBdbaraDcdtfavc9:fBdbaoaqcdtfgDaDydbgDcefBdbaraDcdtfavcufBdbaoadcdtfgDaDydbgDcefBdbaraDcdtfavBdbalcxfhlavclfhvawcufgwmbkkabydbcbBdbk:SEvxui99duv99xu8Jjjjjbc;Wb9Rgw8Kjjjjbawcxfcbc;Kbz:fjjjb8AawcualcdtalcFFFFi0Ecbyd:W:2:cjbHjjjjbbgDBdxawceBd2adci9Uhqalcd4alfhkaoz:mjjjbhocehxinaxgmcethxamak6mbkawcuamcdtgxamcFFFFi0Ecbyd:W:2:cjbHjjjjbbgkBdzawcdBd2akcFeaxz:fjjjbhPavcd4hsdnalTmbamcufhzcbhHindndnaPcbaiaHas2cdtfgmydlgvavcjjjj94SEgxcH4ax7c:F:b:DD2cbamydbgOaOcjjjj94SEgxcH4ax7c;D;O:B8J27cbamydwgAaAcjjjj94SEgmcH4am7c:3F;N8N27azGgkcdtfgmydbgxcuSmbaA::hCav::hXaO::hQcehvinavhmdnaiaxas2cdtfgvIdbaQ9CmbavIdlaX9CmbavIdwaC9BmikamcefhvaPakamfazGgkcdtfgmydbgxcu9hmbkkamaHBdbaHhxkaDaHcdtfaxBdbaHcefgHal9hmbkkcbhkaPcbyd:0:2:cjbH:bjjjbbawceBd2aw9cb83ibawaeadaDalawcxfz:cjjjbcuaqcltadcFFFFd0Ecbyd:W:2:cjbHjjjjbbhLawcxfawyd2gKcdtfaLBdbawaKcefgOBd2dnadci6mbaehxaLhmaqhHindndnaeTmbaxcwfydbhzaxclfydbhvaxydbhPxekakcdfhzakcefhvakhPkJbbbbhQdnaiavas2cdtfgvIdbaiaPas2cdtfgPIdbgX:tgYaiazas2cdtfgzIdlaPIdlgC:tg8ANavIdlaC:tgCazIdbaX:tgEN:tgXaXNaCazIdwaPIdwg3:tg5NavIdwa3:tg3a8AN:tgCaCNa3aENaYa5N:tgYaYNMMg8AJbbbb9BmbJbbjZa8A:r:vhQkamcxfa8AJbbbb9CBdbamcwfaXaQNUdbamclfaYaQNUdbamaCaQNUdbaxcxfhxamczfhmakcifhkaHcufgHmbkkcbhmawcxfaOcdtfcuadcdtg8EadcFFFFi0Ecbyd:W:2:cjbHjjjjbbgvBdbawaKcdfg8FBd2dnadTmbavhxinaxamBdbaxclfhxadamcefgm9hmbkkdnalTmbcbhaawydlhhawydbhginaacdthmdnagaacefgacdtfydbgxagamfydbgmSmbaxam9RhAahamcdtfh8Jcbh8Kina8Ja8Kcdtfg8Lydbgmcd4gkci2g8MamciGcdtgxyd:e:G:cjbfhma8Maxydj:G:cjbfhxdnaeTmbaeamcdtfydbhmaeaxcdtfydbhxkdna8Kcefg8KaA9pmbaLakcltfhOaDamcdtfydbh8NaDaxcdtfydbhya8KhHina8JaHcdtfg8Pydbgmcd4gkci2gzamciGgPcdtgmyd:e:G:cjbfhxazamydj:G:cjbfhmdnaeTmbaeaxcdtfydbhxaeamcdtfydbhmkdndnaDamcdtfydba8NSmbaDaxcdtfydbay9hmekaOIdwaLakcltfgmIdwNaOIdbamIdbNaOIdlamIdlNMMao9ETmbaOydxamydx9hmbdna8LydbciGa8MfgxavaxcdtfgkydbgmSmbinakavamgxcdtfgPydbgmBdbaPhkaxam9hmbka8PydbciGhPkdnaPazfgkavakcdtfgPydbgmSmbinaPavamgkcdtfgzydbgmBdbazhPakam9hmbkkaxakSmbavakcdtfaxBdbkaHcefgHaA9hmbkka8KaA9hmbkkaaal9hmbkkdndndnadTmbcbhzinazhxdnazavazcdtfgHydbgmSmbaHhkinakavamgxcdtfgPydbgmBdbaPhkaxam9hmbkkaHaxBdbazcefgzad9hmbkcbh8Mabcbadcx2z:fjjjbh8Padcd9nmeavhAaeh8NcbhyinaLaycltfhkaeayci2g8JcdtfhDcbhxa8MhHina8PaAaxfydbcx2fhmdndnaeTmba8NaxfydbhzaDaxc:e:G:cjbfydbcdtfydbhOaDaxcj:G:cjbfydbcdtfydbhPxekaxc:e:G:cjbfydba8JfhOaxcj:G:cjbfydba8JfhPaHhzkamakIdbaiaPas2cdtfgPIdwaiazas2cdtfgzIdwgC:tgoaoNaPIdbazIdbgY:tgQaQNaPIdlazIdlg8A:tgXaXNMMaiaOas2cdtfgPIdwaC:tgCaCNaPIdbaY:tgYaYNaPIdla8A:tg8Aa8ANMMNgE:rg3J;As6nJbbjZaoaCNaQaYNaXa8ANMMJbbbbJbbjZa3:vaEJbbbb9BENgQ:lgoaoJbbjZ9EEgoaoJ7;A9s89NJ:L9t9s::MNJ;ob;jZMJbbjZao:t:rNgo:taoaQJbbbb9DENgoNamIdbMUdbamakIdlaoNamIdlMUdlamakIdwaoNamIdwMUdwaHcefhHaxclfgxcx9hmbkaAcxfhAa8Ncxfh8Na8Mcifh8MaycefgyaqSmdxbkkabcbadcx2z:fjjjb8Axekcbhxavhka8Phmindnaxakydb9hmbJbbbbhodnamcwfgPIdbgQaQNamIdbgXaXNamclfgzIdbgCaCNMMgYJbbbb9BmbJbbjZaY:r:vhokaPaQaoNUdbazaCaoNUdbamaXaoNUdbkakclfhkamcxfhmadaxcefgx9hmbkkdnarJbbbb9ETmbawcxfa8Fcdtfcuadcltg8Pa8EcFFFFi0Ecbyd:W:2:cjbHjjjjbbg8JBdbdndnar:ngo:lJbbb9p9DTmbao:Ohmxekcjjjj94hmkaKcifh8Famce9imbamcqamcq9iEh8Nadci6hLcbhAina8Jcba8Pz:fjjjbhPdnaLmbcbhDavhOinavaDcx2fhecbhxinabaOaxfydbgzcx2fgmIdwhoabaeaxcj:G:cjbfydbcdtfydbgHcx2fgkIdwhQamIdbhXakIdbhCamIdlhYakIdlh8AaPazcltfgmamIdxJbbjZMUdxamamIdbaCaX:taoaQNaXaCNaYa8ANMMgXaXNJbbbbaXJbbbb9EEgXNgCMUdbamamIdla8AaY:taXNgYMUdlamaQao:taXNgoamIdwMUdwaPaHcltfgmamIdxJbbjZMUdxamamIdbaC:tUdbamamIdlaY:tUdlamamIdwao:tUdwaxclfgxcx9hmbkaOcxfhOaDcefgDaq9hmbkkdnadTmbaraA:Z:tgoJbbjZaoJbbjZ9DEJbbbZNh8AcbhxavhkabhzaPhmindnaxakydb9hmbamcxfIdbgQJbbbb9ETmbJbbbbhodnamcwfIdba8AaQ:vgQNazcwfgPIdbMgXaXNamIdbaQNazIdbMgCaCNamclfIdbaQNazclfgHIdbMgQaQNMMgYJbbbb9BmbJbbjZaY:r:vhokaPaXaoNUdbaHaQaoNUdbazaCaoNUdbkakclfhkazcxfhzamczfhmadaxcefgx9hmbkkaAcefgAa8N9hmbkkdnadTmbcbhmabhxindnamavydbgkSmbaxabakcx2fgkydwBdwaxak8Pdb83dbkavclfhvaxcxfhxadamcefgm9hmbkkdna8FTmba8Fcdtawcxffc98fhminamydbcbyd:0:2:cjbH:bjjjbbamc98fhma8Fcufg8Fmbkkawc;Wbf8Kjjjjbk9teiucbcbyd:4:2:cjbgeabcifc98GfgbBd:4:2:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabk9teiucbcbyd:4:2:cjbgeabcrfc94GfgbBd:4:2:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikTeeucbabcbyd:4:2:cjbge9Rcifc98GaefgbBd:4:2:cjbdnabZbcztge9nmbabae9RcFFifcz4nb8Akk9pee98abab:Igbabab:Ige:Iab9e9P9q;U;G9c:t;58::I9e8N8Es;O:h;a9w:;:G:Iae9e9c86v;H9t9v:LZ:Iab9e:b9ExpFF;F:;:I9ebbbbbb;WZ:G:G:G:2k0ed98ababab:Ige:Igdaeae:I:Iae9e:NS87:m:h;n;g8::I9et;N;k;I;5bI:;:G:Iadae9e:Y;79U:jzH:bZ:I9e93:S;l9u9v9v;f:;:G:Iab:G:G:2k:K8Flqud98zul988Jjjjjbc:Wl9Rgv8Kjjjjbcbhoadc99fcK9Tgrcbarcb9kEgwc9O2adfhDdnalcdtc:q:G:cjbfydbgqaicufgkfgdcb9imbawak9RhxdnadTmbaqaifgdceGhmawcdtaicdt9Rc:O:G:cjbfhradc9:GhPavc;adfhdcbhoin9ebbbbbbbbhs9ebbbbbbbbhzdnaxaofgHcb9imbarc98fydb:3hzkadaz85ibdnaHcu9imbarydb:3hskadcwfas85ibadczfhdarcwfhraPaocdfgo9hmbkamTmeaxaofhxkdndnaxcb9omb9ebbbbbbbbhzxekaxcdtyd:G:G:cjb:3hzkavc;adfaocitfaz85ibkaDc9OfhOcbhdaqcbaqcb9kEhmaic;:FFFrGhHaiceGhAaicitavc;adffc9WfhPinadhxdndnaice9omb9ebbbbbbbbhzxekcbhr9ebbbbbbbbhzdnakTmbaPhdabhoinaocwf8Ribad8Rib:Iao8Ribadcwf8Rib:Iaz:G:Ghzadc9WfhdaoczfhoaHarcdfgr9hmbkaATmekabarcitf8Ribavc;adfaxakfar9Rcitf8Rib:Iaz:Ghzkavaxcitfaz85ibaPcwfhPaxcefhdaxam9hmbkaic;:FFFrGhHaiceGhCc8VaD9RhXc8WaD9RhQavc;Gifc98fgLaqcdtfhKawcdtc:G:G:cjbfhwavc;adfc94fhYavc;Gifc9Wfh8Aavc9WfhEaDc9Nfh3aqhxdninavaxcitgdf8Ribhzdnaxce9imbcbhrdndnaxce9hmbaxhdxekaxceGhmaxc;:FFFrGhPaEadfhdcbhravc;Gifhoinaoaz9ebbbbbb9W8::I;8d:3gs9ebbbbbb9W;b:Iaz:G;8dBdbaoclfadcwf8Ribas:Ggz9ebbbbbb9W8::I;8d:3gs9ebbbbbb9W;b:Iaz:G;8dBdbad8Ribas:Ghzaocwfhoadc9WfhdaParcdfgr9hmbkamTmeaxar9Rhdkavc;Gifarcdtfaz9ebbbbbb9W8::I;8d:3gs9ebbbbbb9W;b:Iaz:G;8dBdbavadcitfc94f8Ribas:GhzkazaOz:njjjbgz9ebbbbbb;aZ:I:C9ebbbbbba;a:Iaz:Ggzaz;8dg5:3:HhzdndndndndnaOce9ig8Embavc;Gifaxcdtfc98fgdadydbgdadaQ91gdaQt9RgoBdbaoaX91h8Fada5fh5xekaOmeavc;Gifaxcdtfc98fydbcL91h8Fka8Fce9imdxekcdh8Faz9ebbbbbb;GZ9Mmbcbh8Fxekcehodnaxce9imbcbhrcbhPdnaxceSmbaxceGhaaxc;:FFFrGhAcbhravc;GifhdcbhPinadydbhodndndndnaPTmbcFFFrhPxekaoTmecjjjwhPkadaPao9RBdbcbhPxekcehPkadclfgmydbhodndndndnaPmbcFFFrhPxekaoTmecjjjwhPkamaPao9RBdbcehPcbhoxekcbhPcehokadcwfhdaAarcdfgr9hmbkaaTmekavc;GifarcdtfgrydbhddndnaPTmbcFFFrhoxekcehoadTmecjjjwhokaraoad9RBdbcbhokdna8EmbcFFFihddndna3PdebdkcFFFehdkavc;Gifaxcdtfc98fgrarydbadGBdbka5cefh5a8Fcd9hmb9ebbbbbb;WZaz:Hhzcdh8Faombaz9ebbbbbb;WZaOz:njjjb:Hhzkdnaz9ebbbbbbbb9Imbdnaxaq9mmbaxaq9RgdciGhrcbhoaxhPdndnaqax9Rc980mbadc98Ghma8AaxcdtfhdcbhoaxhPinadydbadclfydbadcwfydbadcxfydbaoVVVVhoadc9WfhdaPc98fhPamc98fgmmbkarTmekaLaPcdtfhdinadydbaoVhoadc98fhdarcufgrmbkkaoTmbavc;Gifaxcdtfc98fhdinaxcufhxaOc9OfhOadydbhoadc98fhdaoTmbxlkkaKhdaxhPinaPcefhPadydbhoadc98fhdaoTmbkaYaiaxfcitfhminavc;adfaxaifgAcitfawaxcefgxcdtfydb:385ibdndnaice9omb9ebbbbbbbbhzxekcbhr9ebbbbbbbbhzdnakTmbamhdabhoinaocwf8Ribad8Rib:Iao8Ribadcwf8Rib:Iaz:G:Ghzadc9WfhdaoczfhoaHarcdfgr9hmbkaCTmekabarcitf8Ribavc;adfaAar9Rcitf8Rib:Iaz:Ghzkavaxcitfaz85ibamcwfhmaxaP9imbkaPhxxekkdndnazcKaD9Rz:njjjbgz9ebbbbbb9Wc9MTmbavc;Gifaxcdtfaz9ebbbbbb9W8::I;8dgd:39ebbbbbb9W;b:Iaz:G;8dBdbaxcefhxaDhOxekaz;8dhdkavc;GifaxcdtfadBdbkdnaxcb9imb9ebbbbbb;WZaOz:njjjbhzdndnaxceGTmbaxhoxekavaxcitfazavc;Gifaxcdtfydb:3:I85ibaxcufhoaz9ebbbbbb9W8::IhzkdnaxTmbaocefhraocdtavc;Giffc98fhdaocitavfc94fhoinaoaz9ebbbbbb9W8::Igsadydb:3:I85ibaocwfazadclfydb:3:I85ibadc94fhdaoc9Wfhoas9ebbbbbb9W8::Ihzarc9:fgrmbkkavaxcitfhHaxhdindndnaqaxadgi9RgAaqaA9iEgdcb9omb9ebbbbbbbbhzxekadcefgociGhrdndnadci9pmbcbhd9ebbbbbbbbhzxekcbhPcbaoc98G9Rhm9ebbbbbbbbhzcbhdinadc1:2:cjbf8RibaHadfgocKf8Rib:Iadcj:2:cjbf8Ribaoczf8Rib:Iadc;4:1:cjbf8Ribaocwf8Rib:Iadc;W:1:cjbf8Ribao8Rib:Iaz:G:G:G:GhzadcafhdamaPc98fgP9hmbkarTmecbaP9Rhdkadcithdinadc;W:1:cjbf8RibaHadf8Rib:Iaz:Ghzadcwfhdarcufgrmbkkavc:GefaAcitfaz85ibaHc94fhHaicufhdaicb9kmbkkdndndndndnalPleddblk9ebbbbbbbbhhdnaxce9imbaxhddnaxceGTmbavc:Gefaxcitfgdc94fgoao8Ribgzad8Ribgs:Ggg85ibadasazag:H:G85ibaxcufhdkaxceSmbadcdfhoadcitavc:Geffc9Wfhdinadad8Ribgsadcwfgr8RibggadczfgH8Ribg8J:Ggz:Gg8K85ibaHa8Jagaz:H:G85ibarazasa8K:H:G85ibadc9Wfhdaoc9:fgocd9kmbkaxceSmbaxcefhoaxcitavc:Geffc94fhdinadad8Ribgzadcwfgr8Ribgs:Ggg85ibarasazag:H:G85ibadc94fhdaocufgocd0mbkaxcefhoavc:Gefaxcitfhd9ebbbbbbbbhhinahad8Rib:Ghhadc94fhdaocufgocd0mbkkav8Ri:Gehza8Fmdaeaz85ibaeah85izaeav8Ri:Oe85iwxikdndnaxcb9omb9ebbbbbbbbhzxekdndnaxciGci9hmb9ebbbbbbbbhzaxhoxekaxcefciGhravc:Gefaxcitfhd9ebbbbbbbbhzaxhoinaocufhoazad8Rib:Ghzadc94fhdarcufgrmbkkaxci6mbaocefhraocitavc:Geffc9OfhdinazadcKf8Rib:Gadczf8Rib:Gadcwf8Rib:Gad8Rib:Ghzadc9Gfhdarc98fgrmbkkaeaz:Aaza8FE85ibxdkdndnaxcb9omb9ebbbbbbbbhzxekdndnaxciGci9hmb9ebbbbbbbbhzaxhoxekaxcefciGhravc:Gefaxcitfhd9ebbbbbbbbhzaxhoinaocufhoazad8Rib:Ghzadc94fhdarcufgrmbkkaxci6mbaocefhraocitavc:Geffc9OfhdinazadcKf8Rib:Gadczf8Rib:Gadcwf8Rib:Gad8Rib:Ghzadc9Gfhdarc98fgrmbkkaeaz:Aaza8FE85ibav8Ri:Geaz:Hhzcehddnaxce9imbaxciGhodnaxcufci6mbaxc;8FFFrGhHavc:Gefcafhdcbhrinazadc9Of8Rib:Gadc9Wf8Rib:Gadc94f8Rib:Gad8Rib:GhzadcafhdaHarclfgr9hmbkaoTmearcefhdkavc:Gefadcitfhdinazad8Rib:Ghzadcwfhdaocufgombkkaeaz:Aaza8FE85iwxekaeaz:A85ibaeah:A85izaeav8Ri:Oe:A85iwkavc:Wlf8Kjjjjba5crGk:ediiue98eu8Jjjjjbcz9Rgd8Kjjjjbdndnab:8gicFFFFrGglc;A:F:K;Ul0mbaeab:7gvav9e:d;i;j9T8W9F;KZ:I9ebbbbbbUJ:G9ebbbbbbU;d:Ggv9ebbb9q;7h;5:;:I:Gav9e9J9I8A9H:0z9r:::I:G85ibav;8dhlxekdnalcjjj;8r6mbaeabab:t:785ibcbhlxekadalalcL4c;Q9:fgocLt9R:::785iwadcwfadaocecbz:kjjjbhlad8Ribhvdnaicu9kmbaeav:A85ibcbal9Rhlxekaeav85ibkadczf8Kjjjjbalk;piiiue99e988Jjjjjbcz9Rge8Kjjjjbdndnab:8gdcFFFFrGgic;A:F:K;6i0mbJbbjZhlaicjjj;mi6meab:7z1jjjbhlxekdnaic;r:N;T:dl0mbdnaic;K:x;Bjl6mb9eKR9e9u;7hDn9eKR9e9u;7hD;aadcb9iEab:7:Gz1jjjb:mhlxdkab:7hvdnadcu9kmbav9eKR9e9u;7h;5Z:Gz:jjjjbhlxdk9eKR9e9u;7h;5Zav:Hz:jjjjbhlxekdnaic;v;J1:hl0mbdnaic;G;B:;:fl6mb9eKR9e9u;7hYn9eKR9e9u;7hY;aadcb9iEab:7:Gz1jjjbhlxdkdnadcu9kmb9e;sh8Zu98;zO;aab:7:Hz:jjjjbhlxdkab:79e;sh8Zu98;zO;a:Gz:jjjjbhlxekdnaicjjj;8r6mbabab:thlxekabaecwfz:ljjjbhiae8RiwhvdndndndnaiciGPlbedibkavz1jjjbhlxikav:Az:jjjjbhlxdkavz1jjjb:mhlxekavz:jjjjbhlkaeczf8Kjjjjbalk:Uebdndnaecjw9imbab9ebbbbbb;Gu:IhbdnaecFs9pmbaec:b94fhexdkab9ebbbbbb;Gu:IhbaecpLaecpL6Ec:c9Wfhexekaec:b949kmbab9ebbbbbb9Gi:Ihbdnaec:49W9nmbaec;jrfhexekab9ebbbbbb9Gi:Ihbaec;W9Oaec;W9O0EcMsfhekabaecFrf:T9c80:g:;:Ikk;mQdbcj:Gdk:WQebbbdbbbbbbbebbbibbblbbblbbbobbb:d;5:Ib9e9o9Ub;88PXb;r9x8Nb;D80;1b9I;B;ab88:z:vbc:qJb9J9r;:b:7;E:Rb:39H;fb869U8Kb;s9n9cb6o;GbD;Q8Ub3M;rb;R5;:b8P:X3b;O8::Nb;181:cb9e:78Ub:C;P:eb:08M9Wbc9:9Fb;w:r85b9t:d85b:C;085b:l9F:eby;5:9b;48F87b;EF:xbs:yvbH8V;Vbq9A:lb9T8F9Tb;p9:BbD;l8NbS9p:3b:E9MZbR;Q9Fb:68N91b;L;R;hb8997;Xb;385rbM9s:kb;79R;Qb8F:X9Fbw9D:nb8Wi9wb97;8Sb;W:R9Rba:8;pbB;0:Ab;J:P5b9E9H:rbwE;Mb:f:zWb:GC9Fb:nn9Obj;yFb8N79nboo8Xb;k9wXb;j:O7b97;I9Gb9R:m;abY;e9hb;n9N;dbD;O;Cb9z:dIb:l4;eb:M3:wb9e:V;DbY9x;rb:L8:vbvrFb8Z9:Zb;c8Y;Ob:y9p;Eb:7998Yb8M89;db8E9R;Vb:F;49Eb818F86bu;Y;kb;X:h5b98:qhbf8K98b;v9U;6b8WR93bX87Jb:1C;gb;dY:Db:T;e;cb8S9ncbxb9Db:g99Sb;JGRb:B;g:Ab8Z9Ibb:0;s98b:0:N:xb839v;vb;x8:;2b:JzKb9n4;8b9K:DIb9W;x:Rb9J98;4b96:W9xbLX;Nb;a69wb87;w;zb:N:eUb8K8J;lb;w:k93b9A9u8Jbb8F:5b;XqEbY;o;Fb:F8XFb9M8Efb:z9x9Hb:S;79hb9:u;ybgW:3b8Y;O:jb;M:;9Gb;V;e;nb2BDb9DZ;ubQ;E;xb9y87;Eb;E:BMb;sgyby:g;Ob;I9y9nb;g;k8Ybw;JQb;G99;lbL;a9qb;Z5:NbK;G9Bb8UA80b:dO9Ib:d9ieb;1:o9Bb:T:Wub8E;P;Yb9i9kJbz9N;tb:Q;D;yb:U9F9cbf9H;obqy:Kb;t:z:0bo:M;Yb9C93ub:J;c:db9H881b:k794b:V:m9Ab9V;x:9bR:M9Jb;0:;;lb:n:b;Vb8M;b9Nb9v;kTb;k;zBby:O;sb;c9H:nbO;j93bl8MCbOS:Bb;e9z;eb;i;f9eb9n:Y:rbbL;Zb;uJ:Tb8P6;Lbp;vzbb::;8b8EN;mb9W;o;UbA8:;1b;S;Xjb:Z;N;db;h;4yb:tvNb;bG8:b8UD:ZbkT;Zb1O:Cb:Ra97b8U:1:Fb9hM;cb978Y8Vbx9v9TbV:N:qb9R;N8Fb8X;l:wb95Q9kbc95;Ib;0;F:jb;ON:xb;I;M:eb:z8X:xb1;T9Rb9F9FBb:7pPb9i:A:0b9N:K2bGV9cb:n9D8Yb:FX:4b:8;LDb:n8X8Lb;3t85b8Wv3bmxeb0w9Ob8S;U9yb9h:Q:qbt;Ndb:9;w8Kb;399:Mb9U9iVb:FQ;Vb:oN:Mb:0:r;2b;r9t9rb;pq;Yba:y8Zb;109:b:Y9J9Ob;D8:9Fbn9Dib:f:jub9v9s8Pb839K;ab9T;yzb8Y9i8Yb9B9m91b9oG;ubT9u9UbkD;bbI;19PbC9M;vb8Nr:Db9Dl9qb:087;Bb;Q4;fb:h;5Lb69R99b58N:6b:w9P8Pb;g;m:Sb:TC9ub:q;Ifb1;z:jb8SV9qbl:K::b93rNb;Z8W9Wbb;88Nb;QG:Ob9M;c6b9K;G89b:x;D:db:JZ:xbJNpbm:g:mb8Xc;EbM85:Db;D9W:mbL:3;Nbw;F87bX838Rb9Cj:Gb9Aj:tbzHMbs;O;yb2j:Vb;BF0bU:qsb9zK4b9I:LXb9H;l:7b;h:j:5bzn:9b;s;Ylb6918Nb;R:2;2b;Bg:7bqC:Qb:j8M8Vb9K:d4bD878ZbPN8Ab9r86:Qb5:J;cb:V;T:Ub9C8MOb9T;c9nbR96:Cb;a9w:xbiZ:dbD;W;2b8Rn:mb9T8X:zb85:0rbxaXb;y;d9Bb;1M;eb;g:T0b9o;k:Lb:N83;nb;M:PBb:RMNb;D9c9ObY9J;Eb4:m;Vb9O:l9sb;8;B83b:U:H:Rb;FX8Xbb:U:Hbx;7;Ab9K9n9Mb;Tv:3b8PW8Wb9x9w:;b9hF86bf;5:5b91::;Zby:t;Fb:Rj8Wb9M:m;2bl;lXb;6gob;z;K5b89:Z:Kb9xE:pbB;nDb9o9c;PbA:::Kb8Z8J:1b;W:Q8Ab9pW:Ob;s;b:LbkZsb9B94;nb8J;54b97:llb:jLVb;g:M9tb9V9U;Ib;V;Rbb:B9k9yb;e;A:3b:Q9M:6b4;p;pb;rd5b:X;XRb:m:z;bb;d:T93b:g9i;Ab;39D:Gb;gj;0b:S;W8Vb;D;S:AbZ9C:8b;q;E9Tb:q;h8FbI;B:2b:J8L86bb:V:Ab:T9t:tb:29xlb8PR:0b0j9:b;Ar:Nb4:QPb979z:HbQOIb;C:3Rb;6;Lpb:j;B;:b:j::pb;K42bo:P;8b8:j9Wb:f9UXbp:hFby8:rb9H9N8ZbIK:gb9n:9;Qb:Z;N:Vb:p9T9Ub:v9N85b8X:;9Bb:e;x9ib8W;FQb;hRJb8L9H81b;j9W;ob8W;l:4b:;2pb:Kb:Ibv2;Kb9A;D:Gbh9V9hb9IO;sb:59C:eb9W9H6b9R9w;Gb:z9seb9q9v83b8E;v:3b8Z;X;ebA9U9Fb9D8W;Kb:f8U:Pb5:Y;db:H8YBbw:3:Kb;Q:X;ubQ;3hb:p9P;Kb8NF93bxijb:nnRb9p;n:Gba:L:zb:Z:I;tb8V9Dqb:0;59cbH;A;lb99::;qb:B;B;bb:RL:9b;k:I:bbwf9Cb8U9vLb8Nb9vbuC;Wb;Hr:gbCk9Kb:wc:nb:h::;Eb;ApIb9R8L:2b97:j80bv;Z;:b:5:;:Eb9Of9pb9kI:Ob9p;e9AbR;4:8b;x9A:yb;0;h:vbm9n:nba86:Mb:K9x9FbCZ:XbjU:vb;maebG;D:gb;j;E:2b:;9G;1b9nWHber9Rb:m:W:Sb:Y;a;qb9r9v9ib8E;7Pb:vV;db:Jo87b;an81bo;C97b;GT;mb9o8P;6b;w;k;ib;O;Zcb989K;Eb:B9K;yb;z::8Xb:K:x;db939y;ub9P;J;fb;W;AAb:68688bSKSb9v919Fb;s:9;1b9UM;gb:S8U9DbP9e;Tb38:9cb9H;e:hb8Pp;Pb;N;w;Zbg98;kb9V:r81bw;G;fbF;x:nb9Uf;Ib:Wp;gb:tw;bb989Dtb9R:T:Yb;n9U:Db8:V97b;gHfb;3;p:Pb8P7;Fb:1;j:6b:3b9rb;I:Ymbt:68Kb;L999Gbt;y:kbmX8Sb:bKxb9:9MNbe8PQb:F964bpp::b9wT;Vb;z9:Bb;S;zAb:l:6:5b;e:x;8b8X:O8Nb;X9U;dbN;fBb;y:O9wb:0:O:1b;p;mPbO:jRb9V9x80b8S9w:jb:z;o;Jb;wa:5b9R9E:Qb8:I:CbH9F;mbpk9kb;H;0;7b:o879Tb;I:g8Sb;P;u:eb;8:0:Pb;V;U;rb8U81;jb8V859HbUh9ebE;z;ib:b;8qb;79kfb8V3;yb9t:0:eb9o:z:mb9ug;mbI9v;Cb;a;g;wbkY:wb8A9W:4b9P:v9Kb8M9A9GbZ9s;UbuHsb;0:1Hb;8;l;1b80:8Rb80:8;Ub;O9D;mb;D9E9Gb9N:o:BbM8Z;Vb;jL:4b9H9y:Bb;H9x:8b9r:d;gb;y8:zb;DG9ibR3;Db:VK:Hbh8SSb9z;Z;xb;z96:yb:E9u;ab9p:g;6b9wo;8b;L95:Ub:jgBbU:Tgb9N:t;Cb9v;O:Qb:c8MUb;k;N:Bb9rm:Kb:z8Z:Xb:P;xPb9Pv9ibW:Y;Wbu1:Nb19m:xb;5;rBbhM:Zb97:c9kb:y;phbn:F;Cb;C9h9vb;Ht86b9N;R9cb;::D;Fb9E;u9Fb979N:Kb:6:S96b9v;2:Ib8R18Jbc:69vb9z9UwbhI:gb859h:db:j;J;Mb;L:E;ub6;7nbF9w;Pb3s;kb;f9z:kbN;68Rb;t;b;fbs;f;pb;B9A:Ub9h;f:gb:fJ9Ibh:g87b8S95Nbz9H:hbI9m97bj8S8AbJ:;Ob18M:qb9488:jb:O;e;Kb;L;B97b;e86;cb8M;0;Qb;39N:kbmM:;bW:J8Rb89:t:Xb:998kb:K9r;Cb8N;D9Jb9P;H;Db:ANYb:O8P:vb9O;oybD;T:0b9e:Fab9o:y;kb9W:c9Jb9:988Jbs:58Yb:N;1:obC9w;Nbh;Xwb:1:DIb9V9:9nb:LY9rb:1;5:Rb:c;F;wb:w;D9HbQBdb;e86:Fb:d:I:HbV;T9Tb85:n96b:c:4:Pb9R8Y9CbS8N9Bbb80;Tb;sb93b;8;09vbe9z9nb;GGjbbbbbbbbbbbbn;7h;5ZbbbbR9et8:bbbj:yS;488bbb9G9r;m9487bbbj:dE;W85bbbna8L96Ubbbjg:c;JBbbbb5;Z9P81bc:W:2dkxebbbdbbbn:Bbb";
      var wasmpack = new Uint8Array([
        32,
        0,
        65,
        2,
        1,
        106,
        34,
        33,
        3,
        128,
        11,
        4,
        13,
        64,
        6,
        253,
        10,
        7,
        15,
        116,
        127,
        5,
        8,
        12,
        40,
        16,
        19,
        54,
        20,
        9,
        27,
        255,
        113,
        17,
        42,
        67,
        24,
        23,
        146,
        148,
        18,
        14,
        22,
        45,
        70,
        69,
        56,
        114,
        101,
        21,
        25,
        63,
        75,
        136,
        108,
        28,
        118,
        29,
        73,
        115
      ]);
      if (typeof WebAssembly !== "object") {
        return {
          supported: false
        };
      }
      var instance;
      var ready = WebAssembly.instantiate(unpack(wasm), {}).then(function(result) {
        instance = result.instance;
        instance.exports.__wasm_call_ctors();
      });
      function unpack(data) {
        var result = new Uint8Array(data.length);
        for (var i = 0; i < data.length; ++i) {
          var ch = data.charCodeAt(i);
          result[i] = ch > 96 ? ch - 97 : ch > 64 ? ch - 39 : ch + 4;
        }
        var write = 0;
        for (var i = 0; i < data.length; ++i) {
          result[write++] = result[i] < 60 ? wasmpack[result[i]] : (result[i] - 60) * 64 + result[++i];
        }
        return result.buffer.slice(0, write);
      }
      function assert(cond) {
        if (!cond) {
          throw new Error("Assertion failed");
        }
      }
      function bytes(view) {
        return new Uint8Array(view.buffer, view.byteOffset, view.byteLength);
      }
      function gentangents(indices, index_count, vertex_positions, vertex_count, vertex_positions_stride, vertex_normals, vertex_normals_stride, vertex_uvs, vertex_uvs_stride, options) {
        var sbrk = instance.exports.sbrk;
        var resultp = sbrk(index_count * 16);
        var indicesp = indices ? sbrk(indices.byteLength) : 0;
        var positionsp = sbrk(vertex_positions.byteLength);
        var normalsp = sbrk(vertex_normals.byteLength);
        var uvsp = sbrk(vertex_uvs.byteLength);
        var heap = new Uint8Array(instance.exports.memory.buffer);
        if (indices) heap.set(bytes(indices), indicesp);
        heap.set(bytes(vertex_positions), positionsp);
        heap.set(bytes(vertex_normals), normalsp);
        heap.set(bytes(vertex_uvs), uvsp);
        instance.exports.meshopt_generateTangents(
          resultp,
          indicesp,
          index_count,
          positionsp,
          vertex_count,
          vertex_positions_stride * 4,
          normalsp,
          vertex_normals_stride * 4,
          uvsp,
          vertex_uvs_stride * 4,
          options
        );
        heap = new Uint8Array(instance.exports.memory.buffer);
        var result = new Float32Array(heap.buffer, resultp, index_count * 4).slice();
        sbrk(resultp - sbrk(0));
        return result;
      }
      function gennormals(indices, index_count, vertex_positions, vertex_count, vertex_positions_stride, crease_angle, smoothing) {
        var sbrk = instance.exports.sbrk;
        var resultp = sbrk(index_count * 12);
        var indicesp = indices ? sbrk(indices.byteLength) : 0;
        var positionsp = sbrk(vertex_positions.byteLength);
        var heap = new Uint8Array(instance.exports.memory.buffer);
        if (indices) heap.set(bytes(indices), indicesp);
        heap.set(bytes(vertex_positions), positionsp);
        instance.exports.meshopt_generateNormals(
          resultp,
          indicesp,
          index_count,
          positionsp,
          vertex_count,
          vertex_positions_stride * 4,
          crease_angle,
          smoothing
        );
        heap = new Uint8Array(instance.exports.memory.buffer);
        var result = new Float32Array(heap.buffer, resultp, index_count * 3).slice();
        sbrk(resultp - sbrk(0));
        return result;
      }
      var tangentOptions = {
        Compatible: 1,
        ZeroFallback: 2
      };
      return {
        ready,
        supported: true,
        generateTangents: function(indices, vertex_positions, vertex_positions_stride, vertex_normals, vertex_normals_stride, vertex_uvs, vertex_uvs_stride, flags) {
          assert(
            indices === null || indices instanceof Uint32Array || indices instanceof Int32Array || indices instanceof Uint16Array || indices instanceof Int16Array
          );
          assert(indices === null || indices.length % 3 == 0);
          assert(vertex_positions instanceof Float32Array);
          assert(vertex_positions.length % vertex_positions_stride == 0);
          assert(vertex_positions_stride >= 3);
          assert(vertex_normals instanceof Float32Array);
          assert(vertex_normals.length % vertex_normals_stride == 0);
          assert(vertex_normals_stride >= 3);
          assert(vertex_uvs instanceof Float32Array);
          assert(vertex_uvs.length % vertex_uvs_stride == 0);
          assert(vertex_uvs_stride >= 2);
          assert(vertex_positions.length / vertex_positions_stride == vertex_normals.length / vertex_normals_stride);
          assert(vertex_positions.length / vertex_positions_stride == vertex_uvs.length / vertex_uvs_stride);
          assert(indices !== null || vertex_positions.length / vertex_positions_stride % 3 == 0);
          var options = 0;
          for (var i = 0; i < (flags ? flags.length : 0); ++i) {
            assert(flags[i] in tangentOptions);
            options |= tangentOptions[flags[i]];
          }
          var vertex_count = vertex_positions.length / vertex_positions_stride;
          var index_count = indices ? indices.length : vertex_count;
          var indices32 = indices === null || indices.BYTES_PER_ELEMENT == 4 ? indices : new Uint32Array(indices);
          return gentangents(
            indices32,
            index_count,
            vertex_positions,
            vertex_count,
            vertex_positions_stride,
            vertex_normals,
            vertex_normals_stride,
            vertex_uvs,
            vertex_uvs_stride,
            options
          );
        },
        generateNormals: function(indices, vertex_positions, vertex_positions_stride, crease_angle, smoothing) {
          assert(
            indices === null || indices instanceof Uint32Array || indices instanceof Int32Array || indices instanceof Uint16Array || indices instanceof Int16Array
          );
          assert(indices === null || indices.length % 3 == 0);
          assert(vertex_positions instanceof Float32Array);
          assert(vertex_positions.length % vertex_positions_stride == 0);
          assert(vertex_positions_stride >= 3);
          assert(indices !== null || vertex_positions.length / vertex_positions_stride % 3 == 0);
          assert(crease_angle >= 0 && crease_angle <= Math.PI);
          smoothing = smoothing || 0;
          var vertex_count = vertex_positions.length / vertex_positions_stride;
          var index_count = indices ? indices.length : vertex_count;
          var indices32 = indices === null || indices.BYTES_PER_ELEMENT == 4 ? indices : new Uint32Array(indices);
          return gennormals(indices32, index_count, vertex_positions, vertex_count, vertex_positions_stride, crease_angle, smoothing);
        }
      };
    })();
  }
});

// node_modules/meshoptimizer/index.js
var meshoptimizer_exports = {};
__export(meshoptimizer_exports, {
  MeshoptClusterizer: () => MeshoptClusterizer,
  MeshoptDecoder: () => MeshoptDecoder,
  MeshoptEncoder: () => MeshoptEncoder,
  MeshoptSimplifier: () => MeshoptSimplifier,
  MeshoptTangents: () => MeshoptTangents
});
var init_meshoptimizer = __esm({
  "node_modules/meshoptimizer/index.js"() {
    init_meshopt_encoder();
    init_meshopt_decoder();
    init_meshopt_simplifier();
    init_meshopt_clusterizer();
    init_meshopt_tangents();
  }
});

// node_modules/pngjs/lib/chunkstream.js
var require_chunkstream = __commonJS({
  "node_modules/pngjs/lib/chunkstream.js"(exports2, module2) {
    "use strict";
    var util = require("util");
    var Stream = require("stream");
    var ChunkStream = module2.exports = function() {
      Stream.call(this);
      this._buffers = [];
      this._buffered = 0;
      this._reads = [];
      this._paused = false;
      this._encoding = "utf8";
      this.writable = true;
    };
    util.inherits(ChunkStream, Stream);
    ChunkStream.prototype.read = function(length, callback) {
      this._reads.push({
        length: Math.abs(length),
        // if length < 0 then at most this length
        allowLess: length < 0,
        func: callback
      });
      process.nextTick(
        function() {
          this._process();
          if (this._paused && this._reads && this._reads.length > 0) {
            this._paused = false;
            this.emit("drain");
          }
        }.bind(this)
      );
    };
    ChunkStream.prototype.write = function(data, encoding) {
      if (!this.writable) {
        this.emit("error", new Error("Stream not writable"));
        return false;
      }
      let dataBuffer;
      if (Buffer.isBuffer(data)) {
        dataBuffer = data;
      } else {
        dataBuffer = Buffer.from(data, encoding || this._encoding);
      }
      this._buffers.push(dataBuffer);
      this._buffered += dataBuffer.length;
      this._process();
      if (this._reads && this._reads.length === 0) {
        this._paused = true;
      }
      return this.writable && !this._paused;
    };
    ChunkStream.prototype.end = function(data, encoding) {
      if (data) {
        this.write(data, encoding);
      }
      this.writable = false;
      if (!this._buffers) {
        return;
      }
      if (this._buffers.length === 0) {
        this._end();
      } else {
        this._buffers.push(null);
        this._process();
      }
    };
    ChunkStream.prototype.destroySoon = ChunkStream.prototype.end;
    ChunkStream.prototype._end = function() {
      if (this._reads.length > 0) {
        this.emit("error", new Error("Unexpected end of input"));
      }
      this.destroy();
    };
    ChunkStream.prototype.destroy = function() {
      if (!this._buffers) {
        return;
      }
      this.writable = false;
      this._reads = null;
      this._buffers = null;
      this.emit("close");
    };
    ChunkStream.prototype._processReadAllowingLess = function(read) {
      this._reads.shift();
      let smallerBuf = this._buffers[0];
      if (smallerBuf.length > read.length) {
        this._buffered -= read.length;
        this._buffers[0] = smallerBuf.slice(read.length);
        read.func.call(this, smallerBuf.slice(0, read.length));
      } else {
        this._buffered -= smallerBuf.length;
        this._buffers.shift();
        read.func.call(this, smallerBuf);
      }
    };
    ChunkStream.prototype._processRead = function(read) {
      this._reads.shift();
      let pos = 0;
      let count = 0;
      let data = Buffer.alloc(read.length);
      while (pos < read.length) {
        let buf = this._buffers[count++];
        let len = Math.min(buf.length, read.length - pos);
        buf.copy(data, pos, 0, len);
        pos += len;
        if (len !== buf.length) {
          this._buffers[--count] = buf.slice(len);
        }
      }
      if (count > 0) {
        this._buffers.splice(0, count);
      }
      this._buffered -= read.length;
      read.func.call(this, data);
    };
    ChunkStream.prototype._process = function() {
      try {
        while (this._buffered > 0 && this._reads && this._reads.length > 0) {
          let read = this._reads[0];
          if (read.allowLess) {
            this._processReadAllowingLess(read);
          } else if (this._buffered >= read.length) {
            this._processRead(read);
          } else {
            break;
          }
        }
        if (this._buffers && !this.writable) {
          this._end();
        }
      } catch (ex) {
        this.emit("error", ex);
      }
    };
  }
});

// node_modules/pngjs/lib/interlace.js
var require_interlace = __commonJS({
  "node_modules/pngjs/lib/interlace.js"(exports2) {
    "use strict";
    var imagePasses = [
      {
        // pass 1 - 1px
        x: [0],
        y: [0]
      },
      {
        // pass 2 - 1px
        x: [4],
        y: [0]
      },
      {
        // pass 3 - 2px
        x: [0, 4],
        y: [4]
      },
      {
        // pass 4 - 4px
        x: [2, 6],
        y: [0, 4]
      },
      {
        // pass 5 - 8px
        x: [0, 2, 4, 6],
        y: [2, 6]
      },
      {
        // pass 6 - 16px
        x: [1, 3, 5, 7],
        y: [0, 2, 4, 6]
      },
      {
        // pass 7 - 32px
        x: [0, 1, 2, 3, 4, 5, 6, 7],
        y: [1, 3, 5, 7]
      }
    ];
    exports2.getImagePasses = function(width, height) {
      let images = [];
      let xLeftOver = width % 8;
      let yLeftOver = height % 8;
      let xRepeats = (width - xLeftOver) / 8;
      let yRepeats = (height - yLeftOver) / 8;
      for (let i = 0; i < imagePasses.length; i++) {
        let pass = imagePasses[i];
        let passWidth = xRepeats * pass.x.length;
        let passHeight = yRepeats * pass.y.length;
        for (let j = 0; j < pass.x.length; j++) {
          if (pass.x[j] < xLeftOver) {
            passWidth++;
          } else {
            break;
          }
        }
        for (let j = 0; j < pass.y.length; j++) {
          if (pass.y[j] < yLeftOver) {
            passHeight++;
          } else {
            break;
          }
        }
        if (passWidth > 0 && passHeight > 0) {
          images.push({ width: passWidth, height: passHeight, index: i });
        }
      }
      return images;
    };
    exports2.getInterlaceIterator = function(width) {
      return function(x, y, pass) {
        let outerXLeftOver = x % imagePasses[pass].x.length;
        let outerX = (x - outerXLeftOver) / imagePasses[pass].x.length * 8 + imagePasses[pass].x[outerXLeftOver];
        let outerYLeftOver = y % imagePasses[pass].y.length;
        let outerY = (y - outerYLeftOver) / imagePasses[pass].y.length * 8 + imagePasses[pass].y[outerYLeftOver];
        return outerX * 4 + outerY * width * 4;
      };
    };
  }
});

// node_modules/pngjs/lib/paeth-predictor.js
var require_paeth_predictor = __commonJS({
  "node_modules/pngjs/lib/paeth-predictor.js"(exports2, module2) {
    "use strict";
    module2.exports = function paethPredictor(left, above, upLeft) {
      let paeth = left + above - upLeft;
      let pLeft = Math.abs(paeth - left);
      let pAbove = Math.abs(paeth - above);
      let pUpLeft = Math.abs(paeth - upLeft);
      if (pLeft <= pAbove && pLeft <= pUpLeft) {
        return left;
      }
      if (pAbove <= pUpLeft) {
        return above;
      }
      return upLeft;
    };
  }
});

// node_modules/pngjs/lib/filter-parse.js
var require_filter_parse = __commonJS({
  "node_modules/pngjs/lib/filter-parse.js"(exports2, module2) {
    "use strict";
    var interlaceUtils = require_interlace();
    var paethPredictor = require_paeth_predictor();
    function getByteWidth(width, bpp, depth) {
      let byteWidth = width * bpp;
      if (depth !== 8) {
        byteWidth = Math.ceil(byteWidth / (8 / depth));
      }
      return byteWidth;
    }
    var Filter = module2.exports = function(bitmapInfo, dependencies) {
      let width = bitmapInfo.width;
      let height = bitmapInfo.height;
      let interlace = bitmapInfo.interlace;
      let bpp = bitmapInfo.bpp;
      let depth = bitmapInfo.depth;
      this.read = dependencies.read;
      this.write = dependencies.write;
      this.complete = dependencies.complete;
      this._imageIndex = 0;
      this._images = [];
      if (interlace) {
        let passes = interlaceUtils.getImagePasses(width, height);
        for (let i = 0; i < passes.length; i++) {
          this._images.push({
            byteWidth: getByteWidth(passes[i].width, bpp, depth),
            height: passes[i].height,
            lineIndex: 0
          });
        }
      } else {
        this._images.push({
          byteWidth: getByteWidth(width, bpp, depth),
          height,
          lineIndex: 0
        });
      }
      if (depth === 8) {
        this._xComparison = bpp;
      } else if (depth === 16) {
        this._xComparison = bpp * 2;
      } else {
        this._xComparison = 1;
      }
    };
    Filter.prototype.start = function() {
      this.read(
        this._images[this._imageIndex].byteWidth + 1,
        this._reverseFilterLine.bind(this)
      );
    };
    Filter.prototype._unFilterType1 = function(rawData, unfilteredLine, byteWidth) {
      let xComparison = this._xComparison;
      let xBiggerThan = xComparison - 1;
      for (let x = 0; x < byteWidth; x++) {
        let rawByte = rawData[1 + x];
        let f1Left = x > xBiggerThan ? unfilteredLine[x - xComparison] : 0;
        unfilteredLine[x] = rawByte + f1Left;
      }
    };
    Filter.prototype._unFilterType2 = function(rawData, unfilteredLine, byteWidth) {
      let lastLine = this._lastLine;
      for (let x = 0; x < byteWidth; x++) {
        let rawByte = rawData[1 + x];
        let f2Up = lastLine ? lastLine[x] : 0;
        unfilteredLine[x] = rawByte + f2Up;
      }
    };
    Filter.prototype._unFilterType3 = function(rawData, unfilteredLine, byteWidth) {
      let xComparison = this._xComparison;
      let xBiggerThan = xComparison - 1;
      let lastLine = this._lastLine;
      for (let x = 0; x < byteWidth; x++) {
        let rawByte = rawData[1 + x];
        let f3Up = lastLine ? lastLine[x] : 0;
        let f3Left = x > xBiggerThan ? unfilteredLine[x - xComparison] : 0;
        let f3Add = Math.floor((f3Left + f3Up) / 2);
        unfilteredLine[x] = rawByte + f3Add;
      }
    };
    Filter.prototype._unFilterType4 = function(rawData, unfilteredLine, byteWidth) {
      let xComparison = this._xComparison;
      let xBiggerThan = xComparison - 1;
      let lastLine = this._lastLine;
      for (let x = 0; x < byteWidth; x++) {
        let rawByte = rawData[1 + x];
        let f4Up = lastLine ? lastLine[x] : 0;
        let f4Left = x > xBiggerThan ? unfilteredLine[x - xComparison] : 0;
        let f4UpLeft = x > xBiggerThan && lastLine ? lastLine[x - xComparison] : 0;
        let f4Add = paethPredictor(f4Left, f4Up, f4UpLeft);
        unfilteredLine[x] = rawByte + f4Add;
      }
    };
    Filter.prototype._reverseFilterLine = function(rawData) {
      let filter = rawData[0];
      let unfilteredLine;
      let currentImage = this._images[this._imageIndex];
      let byteWidth = currentImage.byteWidth;
      if (filter === 0) {
        unfilteredLine = rawData.slice(1, byteWidth + 1);
      } else {
        unfilteredLine = Buffer.alloc(byteWidth);
        switch (filter) {
          case 1:
            this._unFilterType1(rawData, unfilteredLine, byteWidth);
            break;
          case 2:
            this._unFilterType2(rawData, unfilteredLine, byteWidth);
            break;
          case 3:
            this._unFilterType3(rawData, unfilteredLine, byteWidth);
            break;
          case 4:
            this._unFilterType4(rawData, unfilteredLine, byteWidth);
            break;
          default:
            throw new Error("Unrecognised filter type - " + filter);
        }
      }
      this.write(unfilteredLine);
      currentImage.lineIndex++;
      if (currentImage.lineIndex >= currentImage.height) {
        this._lastLine = null;
        this._imageIndex++;
        currentImage = this._images[this._imageIndex];
      } else {
        this._lastLine = unfilteredLine;
      }
      if (currentImage) {
        this.read(currentImage.byteWidth + 1, this._reverseFilterLine.bind(this));
      } else {
        this._lastLine = null;
        this.complete();
      }
    };
  }
});

// node_modules/pngjs/lib/filter-parse-async.js
var require_filter_parse_async = __commonJS({
  "node_modules/pngjs/lib/filter-parse-async.js"(exports2, module2) {
    "use strict";
    var util = require("util");
    var ChunkStream = require_chunkstream();
    var Filter = require_filter_parse();
    var FilterAsync = module2.exports = function(bitmapInfo) {
      ChunkStream.call(this);
      let buffers = [];
      let that = this;
      this._filter = new Filter(bitmapInfo, {
        read: this.read.bind(this),
        write: function(buffer) {
          buffers.push(buffer);
        },
        complete: function() {
          that.emit("complete", Buffer.concat(buffers));
        }
      });
      this._filter.start();
    };
    util.inherits(FilterAsync, ChunkStream);
  }
});

// node_modules/pngjs/lib/constants.js
var require_constants = __commonJS({
  "node_modules/pngjs/lib/constants.js"(exports2, module2) {
    "use strict";
    module2.exports = {
      PNG_SIGNATURE: [137, 80, 78, 71, 13, 10, 26, 10],
      TYPE_IHDR: 1229472850,
      TYPE_IEND: 1229278788,
      TYPE_IDAT: 1229209940,
      TYPE_PLTE: 1347179589,
      TYPE_tRNS: 1951551059,
      // eslint-disable-line camelcase
      TYPE_gAMA: 1732332865,
      // eslint-disable-line camelcase
      // color-type bits
      COLORTYPE_GRAYSCALE: 0,
      COLORTYPE_PALETTE: 1,
      COLORTYPE_COLOR: 2,
      COLORTYPE_ALPHA: 4,
      // e.g. grayscale and alpha
      // color-type combinations
      COLORTYPE_PALETTE_COLOR: 3,
      COLORTYPE_COLOR_ALPHA: 6,
      COLORTYPE_TO_BPP_MAP: {
        0: 1,
        2: 3,
        3: 1,
        4: 2,
        6: 4
      },
      GAMMA_DIVISION: 1e5
    };
  }
});

// node_modules/pngjs/lib/crc.js
var require_crc = __commonJS({
  "node_modules/pngjs/lib/crc.js"(exports2, module2) {
    "use strict";
    var crcTable = [];
    (function() {
      for (let i = 0; i < 256; i++) {
        let currentCrc = i;
        for (let j = 0; j < 8; j++) {
          if (currentCrc & 1) {
            currentCrc = 3988292384 ^ currentCrc >>> 1;
          } else {
            currentCrc = currentCrc >>> 1;
          }
        }
        crcTable[i] = currentCrc;
      }
    })();
    var CrcCalculator = module2.exports = function() {
      this._crc = -1;
    };
    CrcCalculator.prototype.write = function(data) {
      for (let i = 0; i < data.length; i++) {
        this._crc = crcTable[(this._crc ^ data[i]) & 255] ^ this._crc >>> 8;
      }
      return true;
    };
    CrcCalculator.prototype.crc32 = function() {
      return this._crc ^ -1;
    };
    CrcCalculator.crc32 = function(buf) {
      let crc = -1;
      for (let i = 0; i < buf.length; i++) {
        crc = crcTable[(crc ^ buf[i]) & 255] ^ crc >>> 8;
      }
      return crc ^ -1;
    };
  }
});

// node_modules/pngjs/lib/parser.js
var require_parser = __commonJS({
  "node_modules/pngjs/lib/parser.js"(exports2, module2) {
    "use strict";
    var constants = require_constants();
    var CrcCalculator = require_crc();
    var Parser = module2.exports = function(options, dependencies) {
      this._options = options;
      options.checkCRC = options.checkCRC !== false;
      this._hasIHDR = false;
      this._hasIEND = false;
      this._emittedHeadersFinished = false;
      this._palette = [];
      this._colorType = 0;
      this._chunks = {};
      this._chunks[constants.TYPE_IHDR] = this._handleIHDR.bind(this);
      this._chunks[constants.TYPE_IEND] = this._handleIEND.bind(this);
      this._chunks[constants.TYPE_IDAT] = this._handleIDAT.bind(this);
      this._chunks[constants.TYPE_PLTE] = this._handlePLTE.bind(this);
      this._chunks[constants.TYPE_tRNS] = this._handleTRNS.bind(this);
      this._chunks[constants.TYPE_gAMA] = this._handleGAMA.bind(this);
      this.read = dependencies.read;
      this.error = dependencies.error;
      this.metadata = dependencies.metadata;
      this.gamma = dependencies.gamma;
      this.transColor = dependencies.transColor;
      this.palette = dependencies.palette;
      this.parsed = dependencies.parsed;
      this.inflateData = dependencies.inflateData;
      this.finished = dependencies.finished;
      this.simpleTransparency = dependencies.simpleTransparency;
      this.headersFinished = dependencies.headersFinished || function() {
      };
    };
    Parser.prototype.start = function() {
      this.read(constants.PNG_SIGNATURE.length, this._parseSignature.bind(this));
    };
    Parser.prototype._parseSignature = function(data) {
      let signature = constants.PNG_SIGNATURE;
      for (let i = 0; i < signature.length; i++) {
        if (data[i] !== signature[i]) {
          this.error(new Error("Invalid file signature"));
          return;
        }
      }
      this.read(8, this._parseChunkBegin.bind(this));
    };
    Parser.prototype._parseChunkBegin = function(data) {
      let length = data.readUInt32BE(0);
      let type = data.readUInt32BE(4);
      let name = "";
      for (let i = 4; i < 8; i++) {
        name += String.fromCharCode(data[i]);
      }
      let ancillary = Boolean(data[4] & 32);
      if (!this._hasIHDR && type !== constants.TYPE_IHDR) {
        this.error(new Error("Expected IHDR on beggining"));
        return;
      }
      this._crc = new CrcCalculator();
      this._crc.write(Buffer.from(name));
      if (this._chunks[type]) {
        return this._chunks[type](length);
      }
      if (!ancillary) {
        this.error(new Error("Unsupported critical chunk type " + name));
        return;
      }
      this.read(length + 4, this._skipChunk.bind(this));
    };
    Parser.prototype._skipChunk = function() {
      this.read(8, this._parseChunkBegin.bind(this));
    };
    Parser.prototype._handleChunkEnd = function() {
      this.read(4, this._parseChunkEnd.bind(this));
    };
    Parser.prototype._parseChunkEnd = function(data) {
      let fileCrc = data.readInt32BE(0);
      let calcCrc = this._crc.crc32();
      if (this._options.checkCRC && calcCrc !== fileCrc) {
        this.error(new Error("Crc error - " + fileCrc + " - " + calcCrc));
        return;
      }
      if (!this._hasIEND) {
        this.read(8, this._parseChunkBegin.bind(this));
      }
    };
    Parser.prototype._handleIHDR = function(length) {
      this.read(length, this._parseIHDR.bind(this));
    };
    Parser.prototype._parseIHDR = function(data) {
      this._crc.write(data);
      let width = data.readUInt32BE(0);
      let height = data.readUInt32BE(4);
      let depth = data[8];
      let colorType = data[9];
      let compr = data[10];
      let filter = data[11];
      let interlace = data[12];
      if (depth !== 8 && depth !== 4 && depth !== 2 && depth !== 1 && depth !== 16) {
        this.error(new Error("Unsupported bit depth " + depth));
        return;
      }
      if (!(colorType in constants.COLORTYPE_TO_BPP_MAP)) {
        this.error(new Error("Unsupported color type"));
        return;
      }
      if (compr !== 0) {
        this.error(new Error("Unsupported compression method"));
        return;
      }
      if (filter !== 0) {
        this.error(new Error("Unsupported filter method"));
        return;
      }
      if (interlace !== 0 && interlace !== 1) {
        this.error(new Error("Unsupported interlace method"));
        return;
      }
      this._colorType = colorType;
      let bpp = constants.COLORTYPE_TO_BPP_MAP[this._colorType];
      this._hasIHDR = true;
      this.metadata({
        width,
        height,
        depth,
        interlace: Boolean(interlace),
        palette: Boolean(colorType & constants.COLORTYPE_PALETTE),
        color: Boolean(colorType & constants.COLORTYPE_COLOR),
        alpha: Boolean(colorType & constants.COLORTYPE_ALPHA),
        bpp,
        colorType
      });
      this._handleChunkEnd();
    };
    Parser.prototype._handlePLTE = function(length) {
      this.read(length, this._parsePLTE.bind(this));
    };
    Parser.prototype._parsePLTE = function(data) {
      this._crc.write(data);
      let entries = Math.floor(data.length / 3);
      for (let i = 0; i < entries; i++) {
        this._palette.push([data[i * 3], data[i * 3 + 1], data[i * 3 + 2], 255]);
      }
      this.palette(this._palette);
      this._handleChunkEnd();
    };
    Parser.prototype._handleTRNS = function(length) {
      this.simpleTransparency();
      this.read(length, this._parseTRNS.bind(this));
    };
    Parser.prototype._parseTRNS = function(data) {
      this._crc.write(data);
      if (this._colorType === constants.COLORTYPE_PALETTE_COLOR) {
        if (this._palette.length === 0) {
          this.error(new Error("Transparency chunk must be after palette"));
          return;
        }
        if (data.length > this._palette.length) {
          this.error(new Error("More transparent colors than palette size"));
          return;
        }
        for (let i = 0; i < data.length; i++) {
          this._palette[i][3] = data[i];
        }
        this.palette(this._palette);
      }
      if (this._colorType === constants.COLORTYPE_GRAYSCALE) {
        this.transColor([data.readUInt16BE(0)]);
      }
      if (this._colorType === constants.COLORTYPE_COLOR) {
        this.transColor([
          data.readUInt16BE(0),
          data.readUInt16BE(2),
          data.readUInt16BE(4)
        ]);
      }
      this._handleChunkEnd();
    };
    Parser.prototype._handleGAMA = function(length) {
      this.read(length, this._parseGAMA.bind(this));
    };
    Parser.prototype._parseGAMA = function(data) {
      this._crc.write(data);
      this.gamma(data.readUInt32BE(0) / constants.GAMMA_DIVISION);
      this._handleChunkEnd();
    };
    Parser.prototype._handleIDAT = function(length) {
      if (!this._emittedHeadersFinished) {
        this._emittedHeadersFinished = true;
        this.headersFinished();
      }
      this.read(-length, this._parseIDAT.bind(this, length));
    };
    Parser.prototype._parseIDAT = function(length, data) {
      this._crc.write(data);
      if (this._colorType === constants.COLORTYPE_PALETTE_COLOR && this._palette.length === 0) {
        throw new Error("Expected palette not found");
      }
      this.inflateData(data);
      let leftOverLength = length - data.length;
      if (leftOverLength > 0) {
        this._handleIDAT(leftOverLength);
      } else {
        this._handleChunkEnd();
      }
    };
    Parser.prototype._handleIEND = function(length) {
      this.read(length, this._parseIEND.bind(this));
    };
    Parser.prototype._parseIEND = function(data) {
      this._crc.write(data);
      this._hasIEND = true;
      this._handleChunkEnd();
      if (this.finished) {
        this.finished();
      }
    };
  }
});

// node_modules/pngjs/lib/bitmapper.js
var require_bitmapper = __commonJS({
  "node_modules/pngjs/lib/bitmapper.js"(exports2) {
    "use strict";
    var interlaceUtils = require_interlace();
    var pixelBppMapper = [
      // 0 - dummy entry
      function() {
      },
      // 1 - L
      // 0: 0, 1: 0, 2: 0, 3: 0xff
      function(pxData, data, pxPos, rawPos) {
        if (rawPos === data.length) {
          throw new Error("Ran out of data");
        }
        let pixel = data[rawPos];
        pxData[pxPos] = pixel;
        pxData[pxPos + 1] = pixel;
        pxData[pxPos + 2] = pixel;
        pxData[pxPos + 3] = 255;
      },
      // 2 - LA
      // 0: 0, 1: 0, 2: 0, 3: 1
      function(pxData, data, pxPos, rawPos) {
        if (rawPos + 1 >= data.length) {
          throw new Error("Ran out of data");
        }
        let pixel = data[rawPos];
        pxData[pxPos] = pixel;
        pxData[pxPos + 1] = pixel;
        pxData[pxPos + 2] = pixel;
        pxData[pxPos + 3] = data[rawPos + 1];
      },
      // 3 - RGB
      // 0: 0, 1: 1, 2: 2, 3: 0xff
      function(pxData, data, pxPos, rawPos) {
        if (rawPos + 2 >= data.length) {
          throw new Error("Ran out of data");
        }
        pxData[pxPos] = data[rawPos];
        pxData[pxPos + 1] = data[rawPos + 1];
        pxData[pxPos + 2] = data[rawPos + 2];
        pxData[pxPos + 3] = 255;
      },
      // 4 - RGBA
      // 0: 0, 1: 1, 2: 2, 3: 3
      function(pxData, data, pxPos, rawPos) {
        if (rawPos + 3 >= data.length) {
          throw new Error("Ran out of data");
        }
        pxData[pxPos] = data[rawPos];
        pxData[pxPos + 1] = data[rawPos + 1];
        pxData[pxPos + 2] = data[rawPos + 2];
        pxData[pxPos + 3] = data[rawPos + 3];
      }
    ];
    var pixelBppCustomMapper = [
      // 0 - dummy entry
      function() {
      },
      // 1 - L
      // 0: 0, 1: 0, 2: 0, 3: 0xff
      function(pxData, pixelData, pxPos, maxBit) {
        let pixel = pixelData[0];
        pxData[pxPos] = pixel;
        pxData[pxPos + 1] = pixel;
        pxData[pxPos + 2] = pixel;
        pxData[pxPos + 3] = maxBit;
      },
      // 2 - LA
      // 0: 0, 1: 0, 2: 0, 3: 1
      function(pxData, pixelData, pxPos) {
        let pixel = pixelData[0];
        pxData[pxPos] = pixel;
        pxData[pxPos + 1] = pixel;
        pxData[pxPos + 2] = pixel;
        pxData[pxPos + 3] = pixelData[1];
      },
      // 3 - RGB
      // 0: 0, 1: 1, 2: 2, 3: 0xff
      function(pxData, pixelData, pxPos, maxBit) {
        pxData[pxPos] = pixelData[0];
        pxData[pxPos + 1] = pixelData[1];
        pxData[pxPos + 2] = pixelData[2];
        pxData[pxPos + 3] = maxBit;
      },
      // 4 - RGBA
      // 0: 0, 1: 1, 2: 2, 3: 3
      function(pxData, pixelData, pxPos) {
        pxData[pxPos] = pixelData[0];
        pxData[pxPos + 1] = pixelData[1];
        pxData[pxPos + 2] = pixelData[2];
        pxData[pxPos + 3] = pixelData[3];
      }
    ];
    function bitRetriever(data, depth) {
      let leftOver = [];
      let i = 0;
      function split() {
        if (i === data.length) {
          throw new Error("Ran out of data");
        }
        let byte = data[i];
        i++;
        let byte8, byte7, byte6, byte5, byte4, byte3, byte2, byte1;
        switch (depth) {
          default:
            throw new Error("unrecognised depth");
          case 16:
            byte2 = data[i];
            i++;
            leftOver.push((byte << 8) + byte2);
            break;
          case 4:
            byte2 = byte & 15;
            byte1 = byte >> 4;
            leftOver.push(byte1, byte2);
            break;
          case 2:
            byte4 = byte & 3;
            byte3 = byte >> 2 & 3;
            byte2 = byte >> 4 & 3;
            byte1 = byte >> 6 & 3;
            leftOver.push(byte1, byte2, byte3, byte4);
            break;
          case 1:
            byte8 = byte & 1;
            byte7 = byte >> 1 & 1;
            byte6 = byte >> 2 & 1;
            byte5 = byte >> 3 & 1;
            byte4 = byte >> 4 & 1;
            byte3 = byte >> 5 & 1;
            byte2 = byte >> 6 & 1;
            byte1 = byte >> 7 & 1;
            leftOver.push(byte1, byte2, byte3, byte4, byte5, byte6, byte7, byte8);
            break;
        }
      }
      return {
        get: function(count) {
          while (leftOver.length < count) {
            split();
          }
          let returner = leftOver.slice(0, count);
          leftOver = leftOver.slice(count);
          return returner;
        },
        resetAfterLine: function() {
          leftOver.length = 0;
        },
        end: function() {
          if (i !== data.length) {
            throw new Error("extra data found");
          }
        }
      };
    }
    function mapImage8Bit(image, pxData, getPxPos, bpp, data, rawPos) {
      let imageWidth = image.width;
      let imageHeight = image.height;
      let imagePass = image.index;
      for (let y = 0; y < imageHeight; y++) {
        for (let x = 0; x < imageWidth; x++) {
          let pxPos = getPxPos(x, y, imagePass);
          pixelBppMapper[bpp](pxData, data, pxPos, rawPos);
          rawPos += bpp;
        }
      }
      return rawPos;
    }
    function mapImageCustomBit(image, pxData, getPxPos, bpp, bits, maxBit) {
      let imageWidth = image.width;
      let imageHeight = image.height;
      let imagePass = image.index;
      for (let y = 0; y < imageHeight; y++) {
        for (let x = 0; x < imageWidth; x++) {
          let pixelData = bits.get(bpp);
          let pxPos = getPxPos(x, y, imagePass);
          pixelBppCustomMapper[bpp](pxData, pixelData, pxPos, maxBit);
        }
        bits.resetAfterLine();
      }
    }
    exports2.dataToBitMap = function(data, bitmapInfo) {
      let width = bitmapInfo.width;
      let height = bitmapInfo.height;
      let depth = bitmapInfo.depth;
      let bpp = bitmapInfo.bpp;
      let interlace = bitmapInfo.interlace;
      let bits;
      if (depth !== 8) {
        bits = bitRetriever(data, depth);
      }
      let pxData;
      if (depth <= 8) {
        pxData = Buffer.alloc(width * height * 4);
      } else {
        pxData = new Uint16Array(width * height * 4);
      }
      let maxBit = Math.pow(2, depth) - 1;
      let rawPos = 0;
      let images;
      let getPxPos;
      if (interlace) {
        images = interlaceUtils.getImagePasses(width, height);
        getPxPos = interlaceUtils.getInterlaceIterator(width, height);
      } else {
        let nonInterlacedPxPos = 0;
        getPxPos = function() {
          let returner = nonInterlacedPxPos;
          nonInterlacedPxPos += 4;
          return returner;
        };
        images = [{ width, height }];
      }
      for (let imageIndex = 0; imageIndex < images.length; imageIndex++) {
        if (depth === 8) {
          rawPos = mapImage8Bit(
            images[imageIndex],
            pxData,
            getPxPos,
            bpp,
            data,
            rawPos
          );
        } else {
          mapImageCustomBit(
            images[imageIndex],
            pxData,
            getPxPos,
            bpp,
            bits,
            maxBit
          );
        }
      }
      if (depth === 8) {
        if (rawPos !== data.length) {
          throw new Error("extra data found");
        }
      } else {
        bits.end();
      }
      return pxData;
    };
  }
});

// node_modules/pngjs/lib/format-normaliser.js
var require_format_normaliser = __commonJS({
  "node_modules/pngjs/lib/format-normaliser.js"(exports2, module2) {
    "use strict";
    function dePalette(indata, outdata, width, height, palette) {
      let pxPos = 0;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          let color = palette[indata[pxPos]];
          if (!color) {
            throw new Error("index " + indata[pxPos] + " not in palette");
          }
          for (let i = 0; i < 4; i++) {
            outdata[pxPos + i] = color[i];
          }
          pxPos += 4;
        }
      }
    }
    function replaceTransparentColor(indata, outdata, width, height, transColor) {
      let pxPos = 0;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          let makeTrans = false;
          if (transColor.length === 1) {
            if (transColor[0] === indata[pxPos]) {
              makeTrans = true;
            }
          } else if (transColor[0] === indata[pxPos] && transColor[1] === indata[pxPos + 1] && transColor[2] === indata[pxPos + 2]) {
            makeTrans = true;
          }
          if (makeTrans) {
            for (let i = 0; i < 4; i++) {
              outdata[pxPos + i] = 0;
            }
          }
          pxPos += 4;
        }
      }
    }
    function scaleDepth(indata, outdata, width, height, depth) {
      let maxOutSample = 255;
      let maxInSample = Math.pow(2, depth) - 1;
      let pxPos = 0;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          for (let i = 0; i < 4; i++) {
            outdata[pxPos + i] = Math.floor(
              indata[pxPos + i] * maxOutSample / maxInSample + 0.5
            );
          }
          pxPos += 4;
        }
      }
    }
    module2.exports = function(indata, imageData, skipRescale = false) {
      let depth = imageData.depth;
      let width = imageData.width;
      let height = imageData.height;
      let colorType = imageData.colorType;
      let transColor = imageData.transColor;
      let palette = imageData.palette;
      let outdata = indata;
      if (colorType === 3) {
        dePalette(indata, outdata, width, height, palette);
      } else {
        if (transColor) {
          replaceTransparentColor(indata, outdata, width, height, transColor);
        }
        if (depth !== 8 && !skipRescale) {
          if (depth === 16) {
            outdata = Buffer.alloc(width * height * 4);
          }
          scaleDepth(indata, outdata, width, height, depth);
        }
      }
      return outdata;
    };
  }
});

// node_modules/pngjs/lib/parser-async.js
var require_parser_async = __commonJS({
  "node_modules/pngjs/lib/parser-async.js"(exports2, module2) {
    "use strict";
    var util = require("util");
    var zlib = require("zlib");
    var ChunkStream = require_chunkstream();
    var FilterAsync = require_filter_parse_async();
    var Parser = require_parser();
    var bitmapper = require_bitmapper();
    var formatNormaliser = require_format_normaliser();
    var ParserAsync = module2.exports = function(options) {
      ChunkStream.call(this);
      this._parser = new Parser(options, {
        read: this.read.bind(this),
        error: this._handleError.bind(this),
        metadata: this._handleMetaData.bind(this),
        gamma: this.emit.bind(this, "gamma"),
        palette: this._handlePalette.bind(this),
        transColor: this._handleTransColor.bind(this),
        finished: this._finished.bind(this),
        inflateData: this._inflateData.bind(this),
        simpleTransparency: this._simpleTransparency.bind(this),
        headersFinished: this._headersFinished.bind(this)
      });
      this._options = options;
      this.writable = true;
      this._parser.start();
    };
    util.inherits(ParserAsync, ChunkStream);
    ParserAsync.prototype._handleError = function(err) {
      this.emit("error", err);
      this.writable = false;
      this.destroy();
      if (this._inflate && this._inflate.destroy) {
        this._inflate.destroy();
      }
      if (this._filter) {
        this._filter.destroy();
        this._filter.on("error", function() {
        });
      }
      this.errord = true;
    };
    ParserAsync.prototype._inflateData = function(data) {
      if (!this._inflate) {
        if (this._bitmapInfo.interlace) {
          this._inflate = zlib.createInflate();
          this._inflate.on("error", this.emit.bind(this, "error"));
          this._filter.on("complete", this._complete.bind(this));
          this._inflate.pipe(this._filter);
        } else {
          let rowSize = (this._bitmapInfo.width * this._bitmapInfo.bpp * this._bitmapInfo.depth + 7 >> 3) + 1;
          let imageSize = rowSize * this._bitmapInfo.height;
          let chunkSize = Math.max(imageSize, zlib.Z_MIN_CHUNK);
          this._inflate = zlib.createInflate({ chunkSize });
          let leftToInflate = imageSize;
          let emitError = this.emit.bind(this, "error");
          this._inflate.on("error", function(err) {
            if (!leftToInflate) {
              return;
            }
            emitError(err);
          });
          this._filter.on("complete", this._complete.bind(this));
          let filterWrite = this._filter.write.bind(this._filter);
          this._inflate.on("data", function(chunk) {
            if (!leftToInflate) {
              return;
            }
            if (chunk.length > leftToInflate) {
              chunk = chunk.slice(0, leftToInflate);
            }
            leftToInflate -= chunk.length;
            filterWrite(chunk);
          });
          this._inflate.on("end", this._filter.end.bind(this._filter));
        }
      }
      this._inflate.write(data);
    };
    ParserAsync.prototype._handleMetaData = function(metaData) {
      this._metaData = metaData;
      this._bitmapInfo = Object.create(metaData);
      this._filter = new FilterAsync(this._bitmapInfo);
    };
    ParserAsync.prototype._handleTransColor = function(transColor) {
      this._bitmapInfo.transColor = transColor;
    };
    ParserAsync.prototype._handlePalette = function(palette) {
      this._bitmapInfo.palette = palette;
    };
    ParserAsync.prototype._simpleTransparency = function() {
      this._metaData.alpha = true;
    };
    ParserAsync.prototype._headersFinished = function() {
      this.emit("metadata", this._metaData);
    };
    ParserAsync.prototype._finished = function() {
      if (this.errord) {
        return;
      }
      if (!this._inflate) {
        this.emit("error", "No Inflate block");
      } else {
        this._inflate.end();
      }
    };
    ParserAsync.prototype._complete = function(filteredData) {
      if (this.errord) {
        return;
      }
      let normalisedBitmapData;
      try {
        let bitmapData = bitmapper.dataToBitMap(filteredData, this._bitmapInfo);
        normalisedBitmapData = formatNormaliser(
          bitmapData,
          this._bitmapInfo,
          this._options.skipRescale
        );
        bitmapData = null;
      } catch (ex) {
        this._handleError(ex);
        return;
      }
      this.emit("parsed", normalisedBitmapData);
    };
  }
});

// node_modules/pngjs/lib/bitpacker.js
var require_bitpacker = __commonJS({
  "node_modules/pngjs/lib/bitpacker.js"(exports2, module2) {
    "use strict";
    var constants = require_constants();
    module2.exports = function(dataIn, width, height, options) {
      let outHasAlpha = [constants.COLORTYPE_COLOR_ALPHA, constants.COLORTYPE_ALPHA].indexOf(
        options.colorType
      ) !== -1;
      if (options.colorType === options.inputColorType) {
        let bigEndian = (function() {
          let buffer = new ArrayBuffer(2);
          new DataView(buffer).setInt16(
            0,
            256,
            true
            /* littleEndian */
          );
          return new Int16Array(buffer)[0] !== 256;
        })();
        if (options.bitDepth === 8 || options.bitDepth === 16 && bigEndian) {
          return dataIn;
        }
      }
      let data = options.bitDepth !== 16 ? dataIn : new Uint16Array(dataIn.buffer);
      let maxValue = 255;
      let inBpp = constants.COLORTYPE_TO_BPP_MAP[options.inputColorType];
      if (inBpp === 4 && !options.inputHasAlpha) {
        inBpp = 3;
      }
      let outBpp = constants.COLORTYPE_TO_BPP_MAP[options.colorType];
      if (options.bitDepth === 16) {
        maxValue = 65535;
        outBpp *= 2;
      }
      let outData = Buffer.alloc(width * height * outBpp);
      let inIndex = 0;
      let outIndex = 0;
      let bgColor = options.bgColor || {};
      if (bgColor.red === void 0) {
        bgColor.red = maxValue;
      }
      if (bgColor.green === void 0) {
        bgColor.green = maxValue;
      }
      if (bgColor.blue === void 0) {
        bgColor.blue = maxValue;
      }
      function getRGBA() {
        let red;
        let green;
        let blue;
        let alpha = maxValue;
        switch (options.inputColorType) {
          case constants.COLORTYPE_COLOR_ALPHA:
            alpha = data[inIndex + 3];
            red = data[inIndex];
            green = data[inIndex + 1];
            blue = data[inIndex + 2];
            break;
          case constants.COLORTYPE_COLOR:
            red = data[inIndex];
            green = data[inIndex + 1];
            blue = data[inIndex + 2];
            break;
          case constants.COLORTYPE_ALPHA:
            alpha = data[inIndex + 1];
            red = data[inIndex];
            green = red;
            blue = red;
            break;
          case constants.COLORTYPE_GRAYSCALE:
            red = data[inIndex];
            green = red;
            blue = red;
            break;
          default:
            throw new Error(
              "input color type:" + options.inputColorType + " is not supported at present"
            );
        }
        if (options.inputHasAlpha) {
          if (!outHasAlpha) {
            alpha /= maxValue;
            red = Math.min(
              Math.max(Math.round((1 - alpha) * bgColor.red + alpha * red), 0),
              maxValue
            );
            green = Math.min(
              Math.max(Math.round((1 - alpha) * bgColor.green + alpha * green), 0),
              maxValue
            );
            blue = Math.min(
              Math.max(Math.round((1 - alpha) * bgColor.blue + alpha * blue), 0),
              maxValue
            );
          }
        }
        return { red, green, blue, alpha };
      }
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          let rgba = getRGBA(data, inIndex);
          switch (options.colorType) {
            case constants.COLORTYPE_COLOR_ALPHA:
            case constants.COLORTYPE_COLOR:
              if (options.bitDepth === 8) {
                outData[outIndex] = rgba.red;
                outData[outIndex + 1] = rgba.green;
                outData[outIndex + 2] = rgba.blue;
                if (outHasAlpha) {
                  outData[outIndex + 3] = rgba.alpha;
                }
              } else {
                outData.writeUInt16BE(rgba.red, outIndex);
                outData.writeUInt16BE(rgba.green, outIndex + 2);
                outData.writeUInt16BE(rgba.blue, outIndex + 4);
                if (outHasAlpha) {
                  outData.writeUInt16BE(rgba.alpha, outIndex + 6);
                }
              }
              break;
            case constants.COLORTYPE_ALPHA:
            case constants.COLORTYPE_GRAYSCALE: {
              let grayscale = (rgba.red + rgba.green + rgba.blue) / 3;
              if (options.bitDepth === 8) {
                outData[outIndex] = grayscale;
                if (outHasAlpha) {
                  outData[outIndex + 1] = rgba.alpha;
                }
              } else {
                outData.writeUInt16BE(grayscale, outIndex);
                if (outHasAlpha) {
                  outData.writeUInt16BE(rgba.alpha, outIndex + 2);
                }
              }
              break;
            }
            default:
              throw new Error("unrecognised color Type " + options.colorType);
          }
          inIndex += inBpp;
          outIndex += outBpp;
        }
      }
      return outData;
    };
  }
});

// node_modules/pngjs/lib/filter-pack.js
var require_filter_pack = __commonJS({
  "node_modules/pngjs/lib/filter-pack.js"(exports2, module2) {
    "use strict";
    var paethPredictor = require_paeth_predictor();
    function filterNone(pxData, pxPos, byteWidth, rawData, rawPos) {
      for (let x = 0; x < byteWidth; x++) {
        rawData[rawPos + x] = pxData[pxPos + x];
      }
    }
    function filterSumNone(pxData, pxPos, byteWidth) {
      let sum = 0;
      let length = pxPos + byteWidth;
      for (let i = pxPos; i < length; i++) {
        sum += Math.abs(pxData[i]);
      }
      return sum;
    }
    function filterSub(pxData, pxPos, byteWidth, rawData, rawPos, bpp) {
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let val = pxData[pxPos + x] - left;
        rawData[rawPos + x] = val;
      }
    }
    function filterSumSub(pxData, pxPos, byteWidth, bpp) {
      let sum = 0;
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let val = pxData[pxPos + x] - left;
        sum += Math.abs(val);
      }
      return sum;
    }
    function filterUp(pxData, pxPos, byteWidth, rawData, rawPos) {
      for (let x = 0; x < byteWidth; x++) {
        let up = pxPos > 0 ? pxData[pxPos + x - byteWidth] : 0;
        let val = pxData[pxPos + x] - up;
        rawData[rawPos + x] = val;
      }
    }
    function filterSumUp(pxData, pxPos, byteWidth) {
      let sum = 0;
      let length = pxPos + byteWidth;
      for (let x = pxPos; x < length; x++) {
        let up = pxPos > 0 ? pxData[x - byteWidth] : 0;
        let val = pxData[x] - up;
        sum += Math.abs(val);
      }
      return sum;
    }
    function filterAvg(pxData, pxPos, byteWidth, rawData, rawPos, bpp) {
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let up = pxPos > 0 ? pxData[pxPos + x - byteWidth] : 0;
        let val = pxData[pxPos + x] - (left + up >> 1);
        rawData[rawPos + x] = val;
      }
    }
    function filterSumAvg(pxData, pxPos, byteWidth, bpp) {
      let sum = 0;
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let up = pxPos > 0 ? pxData[pxPos + x - byteWidth] : 0;
        let val = pxData[pxPos + x] - (left + up >> 1);
        sum += Math.abs(val);
      }
      return sum;
    }
    function filterPaeth(pxData, pxPos, byteWidth, rawData, rawPos, bpp) {
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let up = pxPos > 0 ? pxData[pxPos + x - byteWidth] : 0;
        let upleft = pxPos > 0 && x >= bpp ? pxData[pxPos + x - (byteWidth + bpp)] : 0;
        let val = pxData[pxPos + x] - paethPredictor(left, up, upleft);
        rawData[rawPos + x] = val;
      }
    }
    function filterSumPaeth(pxData, pxPos, byteWidth, bpp) {
      let sum = 0;
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let up = pxPos > 0 ? pxData[pxPos + x - byteWidth] : 0;
        let upleft = pxPos > 0 && x >= bpp ? pxData[pxPos + x - (byteWidth + bpp)] : 0;
        let val = pxData[pxPos + x] - paethPredictor(left, up, upleft);
        sum += Math.abs(val);
      }
      return sum;
    }
    var filters = {
      0: filterNone,
      1: filterSub,
      2: filterUp,
      3: filterAvg,
      4: filterPaeth
    };
    var filterSums = {
      0: filterSumNone,
      1: filterSumSub,
      2: filterSumUp,
      3: filterSumAvg,
      4: filterSumPaeth
    };
    module2.exports = function(pxData, width, height, options, bpp) {
      let filterTypes;
      if (!("filterType" in options) || options.filterType === -1) {
        filterTypes = [0, 1, 2, 3, 4];
      } else if (typeof options.filterType === "number") {
        filterTypes = [options.filterType];
      } else {
        throw new Error("unrecognised filter types");
      }
      if (options.bitDepth === 16) {
        bpp *= 2;
      }
      let byteWidth = width * bpp;
      let rawPos = 0;
      let pxPos = 0;
      let rawData = Buffer.alloc((byteWidth + 1) * height);
      let sel = filterTypes[0];
      for (let y = 0; y < height; y++) {
        if (filterTypes.length > 1) {
          let min = Infinity;
          for (let i = 0; i < filterTypes.length; i++) {
            let sum = filterSums[filterTypes[i]](pxData, pxPos, byteWidth, bpp);
            if (sum < min) {
              sel = filterTypes[i];
              min = sum;
            }
          }
        }
        rawData[rawPos] = sel;
        rawPos++;
        filters[sel](pxData, pxPos, byteWidth, rawData, rawPos, bpp);
        rawPos += byteWidth;
        pxPos += byteWidth;
      }
      return rawData;
    };
  }
});

// node_modules/pngjs/lib/packer.js
var require_packer = __commonJS({
  "node_modules/pngjs/lib/packer.js"(exports2, module2) {
    "use strict";
    var constants = require_constants();
    var CrcStream = require_crc();
    var bitPacker = require_bitpacker();
    var filter = require_filter_pack();
    var zlib = require("zlib");
    var Packer = module2.exports = function(options) {
      this._options = options;
      options.deflateChunkSize = options.deflateChunkSize || 32 * 1024;
      options.deflateLevel = options.deflateLevel != null ? options.deflateLevel : 9;
      options.deflateStrategy = options.deflateStrategy != null ? options.deflateStrategy : 3;
      options.inputHasAlpha = options.inputHasAlpha != null ? options.inputHasAlpha : true;
      options.deflateFactory = options.deflateFactory || zlib.createDeflate;
      options.bitDepth = options.bitDepth || 8;
      options.colorType = typeof options.colorType === "number" ? options.colorType : constants.COLORTYPE_COLOR_ALPHA;
      options.inputColorType = typeof options.inputColorType === "number" ? options.inputColorType : constants.COLORTYPE_COLOR_ALPHA;
      if ([
        constants.COLORTYPE_GRAYSCALE,
        constants.COLORTYPE_COLOR,
        constants.COLORTYPE_COLOR_ALPHA,
        constants.COLORTYPE_ALPHA
      ].indexOf(options.colorType) === -1) {
        throw new Error(
          "option color type:" + options.colorType + " is not supported at present"
        );
      }
      if ([
        constants.COLORTYPE_GRAYSCALE,
        constants.COLORTYPE_COLOR,
        constants.COLORTYPE_COLOR_ALPHA,
        constants.COLORTYPE_ALPHA
      ].indexOf(options.inputColorType) === -1) {
        throw new Error(
          "option input color type:" + options.inputColorType + " is not supported at present"
        );
      }
      if (options.bitDepth !== 8 && options.bitDepth !== 16) {
        throw new Error(
          "option bit depth:" + options.bitDepth + " is not supported at present"
        );
      }
    };
    Packer.prototype.getDeflateOptions = function() {
      return {
        chunkSize: this._options.deflateChunkSize,
        level: this._options.deflateLevel,
        strategy: this._options.deflateStrategy
      };
    };
    Packer.prototype.createDeflate = function() {
      return this._options.deflateFactory(this.getDeflateOptions());
    };
    Packer.prototype.filterData = function(data, width, height) {
      let packedData = bitPacker(data, width, height, this._options);
      let bpp = constants.COLORTYPE_TO_BPP_MAP[this._options.colorType];
      let filteredData = filter(packedData, width, height, this._options, bpp);
      return filteredData;
    };
    Packer.prototype._packChunk = function(type, data) {
      let len = data ? data.length : 0;
      let buf = Buffer.alloc(len + 12);
      buf.writeUInt32BE(len, 0);
      buf.writeUInt32BE(type, 4);
      if (data) {
        data.copy(buf, 8);
      }
      buf.writeInt32BE(
        CrcStream.crc32(buf.slice(4, buf.length - 4)),
        buf.length - 4
      );
      return buf;
    };
    Packer.prototype.packGAMA = function(gamma) {
      let buf = Buffer.alloc(4);
      buf.writeUInt32BE(Math.floor(gamma * constants.GAMMA_DIVISION), 0);
      return this._packChunk(constants.TYPE_gAMA, buf);
    };
    Packer.prototype.packIHDR = function(width, height) {
      let buf = Buffer.alloc(13);
      buf.writeUInt32BE(width, 0);
      buf.writeUInt32BE(height, 4);
      buf[8] = this._options.bitDepth;
      buf[9] = this._options.colorType;
      buf[10] = 0;
      buf[11] = 0;
      buf[12] = 0;
      return this._packChunk(constants.TYPE_IHDR, buf);
    };
    Packer.prototype.packIDAT = function(data) {
      return this._packChunk(constants.TYPE_IDAT, data);
    };
    Packer.prototype.packIEND = function() {
      return this._packChunk(constants.TYPE_IEND, null);
    };
  }
});

// node_modules/pngjs/lib/packer-async.js
var require_packer_async = __commonJS({
  "node_modules/pngjs/lib/packer-async.js"(exports2, module2) {
    "use strict";
    var util = require("util");
    var Stream = require("stream");
    var constants = require_constants();
    var Packer = require_packer();
    var PackerAsync = module2.exports = function(opt) {
      Stream.call(this);
      let options = opt || {};
      this._packer = new Packer(options);
      this._deflate = this._packer.createDeflate();
      this.readable = true;
    };
    util.inherits(PackerAsync, Stream);
    PackerAsync.prototype.pack = function(data, width, height, gamma) {
      this.emit("data", Buffer.from(constants.PNG_SIGNATURE));
      this.emit("data", this._packer.packIHDR(width, height));
      if (gamma) {
        this.emit("data", this._packer.packGAMA(gamma));
      }
      let filteredData = this._packer.filterData(data, width, height);
      this._deflate.on("error", this.emit.bind(this, "error"));
      this._deflate.on(
        "data",
        function(compressedData) {
          this.emit("data", this._packer.packIDAT(compressedData));
        }.bind(this)
      );
      this._deflate.on(
        "end",
        function() {
          this.emit("data", this._packer.packIEND());
          this.emit("end");
        }.bind(this)
      );
      this._deflate.end(filteredData);
    };
  }
});

// node_modules/pngjs/lib/sync-inflate.js
var require_sync_inflate = __commonJS({
  "node_modules/pngjs/lib/sync-inflate.js"(exports2, module2) {
    "use strict";
    var assert = require("assert").ok;
    var zlib = require("zlib");
    var util = require("util");
    var kMaxLength = require("buffer").kMaxLength;
    function Inflate(opts) {
      if (!(this instanceof Inflate)) {
        return new Inflate(opts);
      }
      if (opts && opts.chunkSize < zlib.Z_MIN_CHUNK) {
        opts.chunkSize = zlib.Z_MIN_CHUNK;
      }
      zlib.Inflate.call(this, opts);
      this._offset = this._offset === void 0 ? this._outOffset : this._offset;
      this._buffer = this._buffer || this._outBuffer;
      if (opts && opts.maxLength != null) {
        this._maxLength = opts.maxLength;
      }
    }
    function createInflate(opts) {
      return new Inflate(opts);
    }
    function _close(engine, callback) {
      if (callback) {
        process.nextTick(callback);
      }
      if (!engine._handle) {
        return;
      }
      engine._handle.close();
      engine._handle = null;
    }
    Inflate.prototype._processChunk = function(chunk, flushFlag, asyncCb) {
      if (typeof asyncCb === "function") {
        return zlib.Inflate._processChunk.call(this, chunk, flushFlag, asyncCb);
      }
      let self2 = this;
      let availInBefore = chunk && chunk.length;
      let availOutBefore = this._chunkSize - this._offset;
      let leftToInflate = this._maxLength;
      let inOff = 0;
      let buffers = [];
      let nread = 0;
      let error;
      this.on("error", function(err) {
        error = err;
      });
      function handleChunk(availInAfter, availOutAfter) {
        if (self2._hadError) {
          return;
        }
        let have = availOutBefore - availOutAfter;
        assert(have >= 0, "have should not go down");
        if (have > 0) {
          let out = self2._buffer.slice(self2._offset, self2._offset + have);
          self2._offset += have;
          if (out.length > leftToInflate) {
            out = out.slice(0, leftToInflate);
          }
          buffers.push(out);
          nread += out.length;
          leftToInflate -= out.length;
          if (leftToInflate === 0) {
            return false;
          }
        }
        if (availOutAfter === 0 || self2._offset >= self2._chunkSize) {
          availOutBefore = self2._chunkSize;
          self2._offset = 0;
          self2._buffer = Buffer.allocUnsafe(self2._chunkSize);
        }
        if (availOutAfter === 0) {
          inOff += availInBefore - availInAfter;
          availInBefore = availInAfter;
          return true;
        }
        return false;
      }
      assert(this._handle, "zlib binding closed");
      let res;
      do {
        res = this._handle.writeSync(
          flushFlag,
          chunk,
          // in
          inOff,
          // in_off
          availInBefore,
          // in_len
          this._buffer,
          // out
          this._offset,
          //out_off
          availOutBefore
        );
        res = res || this._writeState;
      } while (!this._hadError && handleChunk(res[0], res[1]));
      if (this._hadError) {
        throw error;
      }
      if (nread >= kMaxLength) {
        _close(this);
        throw new RangeError(
          "Cannot create final Buffer. It would be larger than 0x" + kMaxLength.toString(16) + " bytes"
        );
      }
      let buf = Buffer.concat(buffers, nread);
      _close(this);
      return buf;
    };
    util.inherits(Inflate, zlib.Inflate);
    function zlibBufferSync(engine, buffer) {
      if (typeof buffer === "string") {
        buffer = Buffer.from(buffer);
      }
      if (!(buffer instanceof Buffer)) {
        throw new TypeError("Not a string or buffer");
      }
      let flushFlag = engine._finishFlushFlag;
      if (flushFlag == null) {
        flushFlag = zlib.Z_FINISH;
      }
      return engine._processChunk(buffer, flushFlag);
    }
    function inflateSync(buffer, opts) {
      return zlibBufferSync(new Inflate(opts), buffer);
    }
    module2.exports = exports2 = inflateSync;
    exports2.Inflate = Inflate;
    exports2.createInflate = createInflate;
    exports2.inflateSync = inflateSync;
  }
});

// node_modules/pngjs/lib/sync-reader.js
var require_sync_reader = __commonJS({
  "node_modules/pngjs/lib/sync-reader.js"(exports2, module2) {
    "use strict";
    var SyncReader = module2.exports = function(buffer) {
      this._buffer = buffer;
      this._reads = [];
    };
    SyncReader.prototype.read = function(length, callback) {
      this._reads.push({
        length: Math.abs(length),
        // if length < 0 then at most this length
        allowLess: length < 0,
        func: callback
      });
    };
    SyncReader.prototype.process = function() {
      while (this._reads.length > 0 && this._buffer.length) {
        let read = this._reads[0];
        if (this._buffer.length && (this._buffer.length >= read.length || read.allowLess)) {
          this._reads.shift();
          let buf = this._buffer;
          this._buffer = buf.slice(read.length);
          read.func.call(this, buf.slice(0, read.length));
        } else {
          break;
        }
      }
      if (this._reads.length > 0) {
        throw new Error("There are some read requests waitng on finished stream");
      }
      if (this._buffer.length > 0) {
        throw new Error("unrecognised content at end of stream");
      }
    };
  }
});

// node_modules/pngjs/lib/filter-parse-sync.js
var require_filter_parse_sync = __commonJS({
  "node_modules/pngjs/lib/filter-parse-sync.js"(exports2) {
    "use strict";
    var SyncReader = require_sync_reader();
    var Filter = require_filter_parse();
    exports2.process = function(inBuffer, bitmapInfo) {
      let outBuffers = [];
      let reader = new SyncReader(inBuffer);
      let filter = new Filter(bitmapInfo, {
        read: reader.read.bind(reader),
        write: function(bufferPart) {
          outBuffers.push(bufferPart);
        },
        complete: function() {
        }
      });
      filter.start();
      reader.process();
      return Buffer.concat(outBuffers);
    };
  }
});

// node_modules/pngjs/lib/parser-sync.js
var require_parser_sync = __commonJS({
  "node_modules/pngjs/lib/parser-sync.js"(exports2, module2) {
    "use strict";
    var hasSyncZlib = true;
    var zlib = require("zlib");
    var inflateSync = require_sync_inflate();
    if (!zlib.deflateSync) {
      hasSyncZlib = false;
    }
    var SyncReader = require_sync_reader();
    var FilterSync = require_filter_parse_sync();
    var Parser = require_parser();
    var bitmapper = require_bitmapper();
    var formatNormaliser = require_format_normaliser();
    module2.exports = function(buffer, options) {
      if (!hasSyncZlib) {
        throw new Error(
          "To use the sync capability of this library in old node versions, please pin pngjs to v2.3.0"
        );
      }
      let err;
      function handleError(_err_) {
        err = _err_;
      }
      let metaData;
      function handleMetaData(_metaData_) {
        metaData = _metaData_;
      }
      function handleTransColor(transColor) {
        metaData.transColor = transColor;
      }
      function handlePalette(palette) {
        metaData.palette = palette;
      }
      function handleSimpleTransparency() {
        metaData.alpha = true;
      }
      let gamma;
      function handleGamma(_gamma_) {
        gamma = _gamma_;
      }
      let inflateDataList = [];
      function handleInflateData(inflatedData2) {
        inflateDataList.push(inflatedData2);
      }
      let reader = new SyncReader(buffer);
      let parser = new Parser(options, {
        read: reader.read.bind(reader),
        error: handleError,
        metadata: handleMetaData,
        gamma: handleGamma,
        palette: handlePalette,
        transColor: handleTransColor,
        inflateData: handleInflateData,
        simpleTransparency: handleSimpleTransparency
      });
      parser.start();
      reader.process();
      if (err) {
        throw err;
      }
      let inflateData = Buffer.concat(inflateDataList);
      inflateDataList.length = 0;
      let inflatedData;
      if (metaData.interlace) {
        inflatedData = zlib.inflateSync(inflateData);
      } else {
        let rowSize = (metaData.width * metaData.bpp * metaData.depth + 7 >> 3) + 1;
        let imageSize = rowSize * metaData.height;
        inflatedData = inflateSync(inflateData, {
          chunkSize: imageSize,
          maxLength: imageSize
        });
      }
      inflateData = null;
      if (!inflatedData || !inflatedData.length) {
        throw new Error("bad png - invalid inflate data response");
      }
      let unfilteredData = FilterSync.process(inflatedData, metaData);
      inflateData = null;
      let bitmapData = bitmapper.dataToBitMap(unfilteredData, metaData);
      unfilteredData = null;
      let normalisedBitmapData = formatNormaliser(
        bitmapData,
        metaData,
        options.skipRescale
      );
      metaData.data = normalisedBitmapData;
      metaData.gamma = gamma || 0;
      return metaData;
    };
  }
});

// node_modules/pngjs/lib/packer-sync.js
var require_packer_sync = __commonJS({
  "node_modules/pngjs/lib/packer-sync.js"(exports2, module2) {
    "use strict";
    var hasSyncZlib = true;
    var zlib = require("zlib");
    if (!zlib.deflateSync) {
      hasSyncZlib = false;
    }
    var constants = require_constants();
    var Packer = require_packer();
    module2.exports = function(metaData, opt) {
      if (!hasSyncZlib) {
        throw new Error(
          "To use the sync capability of this library in old node versions, please pin pngjs to v2.3.0"
        );
      }
      let options = opt || {};
      let packer = new Packer(options);
      let chunks = [];
      chunks.push(Buffer.from(constants.PNG_SIGNATURE));
      chunks.push(packer.packIHDR(metaData.width, metaData.height));
      if (metaData.gamma) {
        chunks.push(packer.packGAMA(metaData.gamma));
      }
      let filteredData = packer.filterData(
        metaData.data,
        metaData.width,
        metaData.height
      );
      let compressedData = zlib.deflateSync(
        filteredData,
        packer.getDeflateOptions()
      );
      filteredData = null;
      if (!compressedData || !compressedData.length) {
        throw new Error("bad png - invalid compressed data response");
      }
      chunks.push(packer.packIDAT(compressedData));
      chunks.push(packer.packIEND());
      return Buffer.concat(chunks);
    };
  }
});

// node_modules/pngjs/lib/png-sync.js
var require_png_sync = __commonJS({
  "node_modules/pngjs/lib/png-sync.js"(exports2) {
    "use strict";
    var parse = require_parser_sync();
    var pack = require_packer_sync();
    exports2.read = function(buffer, options) {
      return parse(buffer, options || {});
    };
    exports2.write = function(png, options) {
      return pack(png, options);
    };
  }
});

// node_modules/pngjs/lib/png.js
var require_png = __commonJS({
  "node_modules/pngjs/lib/png.js"(exports2) {
    "use strict";
    var util = require("util");
    var Stream = require("stream");
    var Parser = require_parser_async();
    var Packer = require_packer_async();
    var PNGSync = require_png_sync();
    var PNG2 = exports2.PNG = function(options) {
      Stream.call(this);
      options = options || {};
      this.width = options.width | 0;
      this.height = options.height | 0;
      this.data = this.width > 0 && this.height > 0 ? Buffer.alloc(4 * this.width * this.height) : null;
      if (options.fill && this.data) {
        this.data.fill(0);
      }
      this.gamma = 0;
      this.readable = this.writable = true;
      this._parser = new Parser(options);
      this._parser.on("error", this.emit.bind(this, "error"));
      this._parser.on("close", this._handleClose.bind(this));
      this._parser.on("metadata", this._metadata.bind(this));
      this._parser.on("gamma", this._gamma.bind(this));
      this._parser.on(
        "parsed",
        function(data) {
          this.data = data;
          this.emit("parsed", data);
        }.bind(this)
      );
      this._packer = new Packer(options);
      this._packer.on("data", this.emit.bind(this, "data"));
      this._packer.on("end", this.emit.bind(this, "end"));
      this._parser.on("close", this._handleClose.bind(this));
      this._packer.on("error", this.emit.bind(this, "error"));
    };
    util.inherits(PNG2, Stream);
    PNG2.sync = PNGSync;
    PNG2.prototype.pack = function() {
      if (!this.data || !this.data.length) {
        this.emit("error", "No data provided");
        return this;
      }
      process.nextTick(
        function() {
          this._packer.pack(this.data, this.width, this.height, this.gamma);
        }.bind(this)
      );
      return this;
    };
    PNG2.prototype.parse = function(data, callback) {
      if (callback) {
        let onParsed, onError;
        onParsed = function(parsedData) {
          this.removeListener("error", onError);
          this.data = parsedData;
          callback(null, this);
        }.bind(this);
        onError = function(err) {
          this.removeListener("parsed", onParsed);
          callback(err, null);
        }.bind(this);
        this.once("parsed", onParsed);
        this.once("error", onError);
      }
      this.end(data);
      return this;
    };
    PNG2.prototype.write = function(data) {
      this._parser.write(data);
      return true;
    };
    PNG2.prototype.end = function(data) {
      this._parser.end(data);
    };
    PNG2.prototype._metadata = function(metadata) {
      this.width = metadata.width;
      this.height = metadata.height;
      this.emit("metadata", metadata);
    };
    PNG2.prototype._gamma = function(gamma) {
      this.gamma = gamma;
    };
    PNG2.prototype._handleClose = function() {
      if (!this._parser.writable && !this._packer.readable) {
        this.emit("close");
      }
    };
    PNG2.bitblt = function(src, dst, srcX, srcY, width, height, deltaX, deltaY) {
      srcX |= 0;
      srcY |= 0;
      width |= 0;
      height |= 0;
      deltaX |= 0;
      deltaY |= 0;
      if (srcX > src.width || srcY > src.height || srcX + width > src.width || srcY + height > src.height) {
        throw new Error("bitblt reading outside image");
      }
      if (deltaX > dst.width || deltaY > dst.height || deltaX + width > dst.width || deltaY + height > dst.height) {
        throw new Error("bitblt writing outside image");
      }
      for (let y = 0; y < height; y++) {
        src.data.copy(
          dst.data,
          (deltaY + y) * dst.width + deltaX << 2,
          (srcY + y) * src.width + srcX << 2,
          (srcY + y) * src.width + srcX + width << 2
        );
      }
    };
    PNG2.prototype.bitblt = function(dst, srcX, srcY, width, height, deltaX, deltaY) {
      PNG2.bitblt(this, dst, srcX, srcY, width, height, deltaX, deltaY);
      return this;
    };
    PNG2.adjustGamma = function(src) {
      if (src.gamma) {
        for (let y = 0; y < src.height; y++) {
          for (let x = 0; x < src.width; x++) {
            let idx = src.width * y + x << 2;
            for (let i = 0; i < 3; i++) {
              let sample = src.data[idx + i] / 255;
              sample = Math.pow(sample, 1 / 2.2 / src.gamma);
              src.data[idx + i] = Math.round(sample * 255);
            }
          }
        }
        src.gamma = 0;
      }
    };
    PNG2.prototype.adjustGamma = function() {
      PNG2.adjustGamma(this);
    };
  }
});

// node_modules/@jsquash/webp/codec/dec/webp_dec.js
var import_meta, Module, webp_dec_default;
var init_webp_dec = __esm({
  "node_modules/@jsquash/webp/codec/dec/webp_dec.js"() {
    import_meta = {};
    Module = (() => {
      var _scriptDir = import_meta.url;
      return (function(Module2 = {}) {
        var Module2 = typeof Module2 != "undefined" ? Module2 : {};
        var readyPromiseResolve, readyPromiseReject;
        Module2["ready"] = new Promise(function(resolve, reject) {
          readyPromiseResolve = resolve;
          readyPromiseReject = reject;
        });
        const isServiceWorker = globalThis.ServiceWorkerGlobalScope !== void 0;
        const isRunningInCloudFlareWorkers = isServiceWorker && typeof self !== "undefined" && globalThis.caches && globalThis.caches.default !== void 0;
        const isRunningInNode = typeof process === "object" && process.release && process.release.name === "node";
        if (isRunningInCloudFlareWorkers || isRunningInNode) {
          if (!globalThis.ImageData) {
            globalThis.ImageData = class ImageData {
              constructor(data, width, height) {
                this.data = data;
                this.width = width;
                this.height = height;
              }
            };
          }
          if (import_meta.url === void 0) {
            import_meta.url = "https://localhost";
          }
          if (typeof self !== "undefined" && self.location === void 0) {
            self.location = { href: "" };
          }
        }
        var moduleOverrides = Object.assign({}, Module2);
        var arguments_ = [];
        var thisProgram = "./this.program";
        var quit_ = (status, toThrow) => {
          throw toThrow;
        };
        var ENVIRONMENT_IS_WEB = typeof window == "object";
        var ENVIRONMENT_IS_WORKER = typeof importScripts == "function";
        var ENVIRONMENT_IS_NODE = typeof process == "object" && typeof process.versions == "object" && typeof process.versions.node == "string";
        var scriptDirectory = "";
        function locateFile(path) {
          if (Module2["locateFile"]) {
            return Module2["locateFile"](path, scriptDirectory);
          }
          return scriptDirectory + path;
        }
        var read_, readAsync, readBinary, setWindowTitle;
        if (ENVIRONMENT_IS_WEB || ENVIRONMENT_IS_WORKER) {
          if (ENVIRONMENT_IS_WORKER) {
            scriptDirectory = self.location.href;
          } else if (typeof document != "undefined" && document.currentScript) {
            scriptDirectory = document.currentScript.src;
          }
          if (_scriptDir) {
            scriptDirectory = _scriptDir;
          }
          if (scriptDirectory.indexOf("blob:") !== 0) {
            scriptDirectory = scriptDirectory.substr(0, scriptDirectory.replace(/[?#].*/, "").lastIndexOf("/") + 1);
          } else {
            scriptDirectory = "";
          }
          {
            read_ = (url) => {
              var xhr = new XMLHttpRequest();
              xhr.open("GET", url, false);
              xhr.send(null);
              return xhr.responseText;
            };
            if (ENVIRONMENT_IS_WORKER) {
              readBinary = (url) => {
                var xhr = new XMLHttpRequest();
                xhr.open("GET", url, false);
                xhr.responseType = "arraybuffer";
                xhr.send(null);
                return new Uint8Array(xhr.response);
              };
            }
            readAsync = (url, onload, onerror) => {
              var xhr = new XMLHttpRequest();
              xhr.open("GET", url, true);
              xhr.responseType = "arraybuffer";
              xhr.onload = () => {
                if (xhr.status == 200 || xhr.status == 0 && xhr.response) {
                  onload(xhr.response);
                  return;
                }
                onerror();
              };
              xhr.onerror = onerror;
              xhr.send(null);
            };
          }
          setWindowTitle = (title) => document.title = title;
        } else {
        }
        var out = Module2["print"] || console.log.bind(console);
        var err = Module2["printErr"] || console.warn.bind(console);
        Object.assign(Module2, moduleOverrides);
        moduleOverrides = null;
        if (Module2["arguments"]) arguments_ = Module2["arguments"];
        if (Module2["thisProgram"]) thisProgram = Module2["thisProgram"];
        if (Module2["quit"]) quit_ = Module2["quit"];
        var wasmBinary;
        if (Module2["wasmBinary"]) wasmBinary = Module2["wasmBinary"];
        var noExitRuntime = Module2["noExitRuntime"] || true;
        if (typeof WebAssembly != "object") {
          abort("no native wasm support detected");
        }
        var wasmMemory;
        var ABORT = false;
        var EXITSTATUS;
        function UTF8ArrayToString(heapOrArray, idx, maxBytesToRead) {
          var endIdx = idx + maxBytesToRead;
          var str = "";
          while (!(idx >= endIdx)) {
            var u0 = heapOrArray[idx++];
            if (!u0) return str;
            if (!(u0 & 128)) {
              str += String.fromCharCode(u0);
              continue;
            }
            var u1 = heapOrArray[idx++] & 63;
            if ((u0 & 224) == 192) {
              str += String.fromCharCode((u0 & 31) << 6 | u1);
              continue;
            }
            var u2 = heapOrArray[idx++] & 63;
            if ((u0 & 240) == 224) {
              u0 = (u0 & 15) << 12 | u1 << 6 | u2;
            } else {
              u0 = (u0 & 7) << 18 | u1 << 12 | u2 << 6 | heapOrArray[idx++] & 63;
            }
            if (u0 < 65536) {
              str += String.fromCharCode(u0);
            } else {
              var ch = u0 - 65536;
              str += String.fromCharCode(55296 | ch >> 10, 56320 | ch & 1023);
            }
          }
          return str;
        }
        function UTF8ToString(ptr, maxBytesToRead) {
          return ptr ? UTF8ArrayToString(HEAPU8, ptr, maxBytesToRead) : "";
        }
        function stringToUTF8Array(str, heap, outIdx, maxBytesToWrite) {
          if (!(maxBytesToWrite > 0)) return 0;
          var startIdx = outIdx;
          var endIdx = outIdx + maxBytesToWrite - 1;
          for (var i = 0; i < str.length; ++i) {
            var u = str.charCodeAt(i);
            if (u >= 55296 && u <= 57343) {
              var u1 = str.charCodeAt(++i);
              u = 65536 + ((u & 1023) << 10) | u1 & 1023;
            }
            if (u <= 127) {
              if (outIdx >= endIdx) break;
              heap[outIdx++] = u;
            } else if (u <= 2047) {
              if (outIdx + 1 >= endIdx) break;
              heap[outIdx++] = 192 | u >> 6;
              heap[outIdx++] = 128 | u & 63;
            } else if (u <= 65535) {
              if (outIdx + 2 >= endIdx) break;
              heap[outIdx++] = 224 | u >> 12;
              heap[outIdx++] = 128 | u >> 6 & 63;
              heap[outIdx++] = 128 | u & 63;
            } else {
              if (outIdx + 3 >= endIdx) break;
              heap[outIdx++] = 240 | u >> 18;
              heap[outIdx++] = 128 | u >> 12 & 63;
              heap[outIdx++] = 128 | u >> 6 & 63;
              heap[outIdx++] = 128 | u & 63;
            }
          }
          heap[outIdx] = 0;
          return outIdx - startIdx;
        }
        function stringToUTF8(str, outPtr, maxBytesToWrite) {
          return stringToUTF8Array(str, HEAPU8, outPtr, maxBytesToWrite);
        }
        function lengthBytesUTF8(str) {
          var len = 0;
          for (var i = 0; i < str.length; ++i) {
            var c = str.charCodeAt(i);
            if (c <= 127) {
              len++;
            } else if (c <= 2047) {
              len += 2;
            } else if (c >= 55296 && c <= 57343) {
              len += 4;
              ++i;
            } else {
              len += 3;
            }
          }
          return len;
        }
        var HEAP8, HEAPU8, HEAP16, HEAPU16, HEAP32, HEAPU32, HEAPF32, HEAPF64;
        function updateMemoryViews() {
          var b = wasmMemory.buffer;
          Module2["HEAP8"] = HEAP8 = new Int8Array(b);
          Module2["HEAP16"] = HEAP16 = new Int16Array(b);
          Module2["HEAP32"] = HEAP32 = new Int32Array(b);
          Module2["HEAPU8"] = HEAPU8 = new Uint8Array(b);
          Module2["HEAPU16"] = HEAPU16 = new Uint16Array(b);
          Module2["HEAPU32"] = HEAPU32 = new Uint32Array(b);
          Module2["HEAPF32"] = HEAPF32 = new Float32Array(b);
          Module2["HEAPF64"] = HEAPF64 = new Float64Array(b);
        }
        var wasmTable;
        var __ATPRERUN__ = [];
        var __ATINIT__ = [];
        var __ATPOSTRUN__ = [];
        var runtimeInitialized = false;
        function preRun() {
          if (Module2["preRun"]) {
            if (typeof Module2["preRun"] == "function") Module2["preRun"] = [Module2["preRun"]];
            while (Module2["preRun"].length) {
              addOnPreRun(Module2["preRun"].shift());
            }
          }
          callRuntimeCallbacks(__ATPRERUN__);
        }
        function initRuntime() {
          runtimeInitialized = true;
          callRuntimeCallbacks(__ATINIT__);
        }
        function postRun() {
          if (Module2["postRun"]) {
            if (typeof Module2["postRun"] == "function") Module2["postRun"] = [Module2["postRun"]];
            while (Module2["postRun"].length) {
              addOnPostRun(Module2["postRun"].shift());
            }
          }
          callRuntimeCallbacks(__ATPOSTRUN__);
        }
        function addOnPreRun(cb) {
          __ATPRERUN__.unshift(cb);
        }
        function addOnInit(cb) {
          __ATINIT__.unshift(cb);
        }
        function addOnPostRun(cb) {
          __ATPOSTRUN__.unshift(cb);
        }
        var runDependencies = 0;
        var runDependencyWatcher = null;
        var dependenciesFulfilled = null;
        function addRunDependency(id) {
          runDependencies++;
          if (Module2["monitorRunDependencies"]) {
            Module2["monitorRunDependencies"](runDependencies);
          }
        }
        function removeRunDependency(id) {
          runDependencies--;
          if (Module2["monitorRunDependencies"]) {
            Module2["monitorRunDependencies"](runDependencies);
          }
          if (runDependencies == 0) {
            if (runDependencyWatcher !== null) {
              clearInterval(runDependencyWatcher);
              runDependencyWatcher = null;
            }
            if (dependenciesFulfilled) {
              var callback = dependenciesFulfilled;
              dependenciesFulfilled = null;
              callback();
            }
          }
        }
        function abort(what) {
          if (Module2["onAbort"]) {
            Module2["onAbort"](what);
          }
          what = "Aborted(" + what + ")";
          err(what);
          ABORT = true;
          EXITSTATUS = 1;
          what += ". Build with -sASSERTIONS for more info.";
          var e = new WebAssembly.RuntimeError(what);
          readyPromiseReject(e);
          throw e;
        }
        var dataURIPrefix = "data:application/octet-stream;base64,";
        function isDataURI(filename) {
          return filename.startsWith(dataURIPrefix);
        }
        var wasmBinaryFile;
        if (Module2["locateFile"]) {
          wasmBinaryFile = "webp_dec.wasm";
          if (!isDataURI(wasmBinaryFile)) {
            wasmBinaryFile = locateFile(wasmBinaryFile);
          }
        } else {
          wasmBinaryFile = new URL("webp_dec.wasm", import_meta.url).href;
        }
        function getBinary(file) {
          try {
            if (file == wasmBinaryFile && wasmBinary) {
              return new Uint8Array(wasmBinary);
            }
            if (readBinary) {
              return readBinary(file);
            }
            throw "both async and sync fetching of the wasm failed";
          } catch (err2) {
            abort(err2);
          }
        }
        function getBinaryPromise(binaryFile) {
          if (!wasmBinary && (ENVIRONMENT_IS_WEB || ENVIRONMENT_IS_WORKER)) {
            if (typeof fetch == "function") {
              return fetch(binaryFile, { credentials: "same-origin" }).then(function(response) {
                if (!response["ok"]) {
                  throw "failed to load wasm binary file at '" + binaryFile + "'";
                }
                return response["arrayBuffer"]();
              }).catch(function() {
                return getBinary(binaryFile);
              });
            }
          }
          return Promise.resolve().then(function() {
            return getBinary(binaryFile);
          });
        }
        function instantiateArrayBuffer(binaryFile, imports, receiver) {
          return getBinaryPromise(binaryFile).then(function(binary) {
            return WebAssembly.instantiate(binary, imports);
          }).then(function(instance) {
            return instance;
          }).then(receiver, function(reason) {
            err("failed to asynchronously prepare wasm: " + reason);
            abort(reason);
          });
        }
        function instantiateAsync(binary, binaryFile, imports, callback) {
          if (!binary && typeof WebAssembly.instantiateStreaming == "function" && !isDataURI(binaryFile) && typeof fetch == "function") {
            return fetch(binaryFile, { credentials: "same-origin" }).then(function(response) {
              var result = WebAssembly.instantiateStreaming(response, imports);
              return result.then(callback, function(reason) {
                err("wasm streaming compile failed: " + reason);
                err("falling back to ArrayBuffer instantiation");
                return instantiateArrayBuffer(binaryFile, imports, callback);
              });
            });
          } else {
            return instantiateArrayBuffer(binaryFile, imports, callback);
          }
        }
        function createWasm() {
          var info = { "a": wasmImports };
          function receiveInstance(instance, module2) {
            var exports2 = instance.exports;
            Module2["asm"] = exports2;
            wasmMemory = Module2["asm"]["s"];
            updateMemoryViews();
            wasmTable = Module2["asm"]["y"];
            addOnInit(Module2["asm"]["t"]);
            removeRunDependency("wasm-instantiate");
            return exports2;
          }
          addRunDependency("wasm-instantiate");
          function receiveInstantiationResult(result) {
            receiveInstance(result["instance"]);
          }
          if (Module2["instantiateWasm"]) {
            try {
              return Module2["instantiateWasm"](info, receiveInstance);
            } catch (e) {
              err("Module.instantiateWasm callback failed with error: " + e);
              readyPromiseReject(e);
            }
          }
          instantiateAsync(wasmBinary, wasmBinaryFile, info, receiveInstantiationResult).catch(readyPromiseReject);
          return {};
        }
        function callRuntimeCallbacks(callbacks) {
          while (callbacks.length > 0) {
            callbacks.shift()(Module2);
          }
        }
        function ExceptionInfo(excPtr) {
          this.excPtr = excPtr;
          this.ptr = excPtr - 24;
          this.set_type = function(type) {
            HEAPU32[this.ptr + 4 >> 2] = type;
          };
          this.get_type = function() {
            return HEAPU32[this.ptr + 4 >> 2];
          };
          this.set_destructor = function(destructor) {
            HEAPU32[this.ptr + 8 >> 2] = destructor;
          };
          this.get_destructor = function() {
            return HEAPU32[this.ptr + 8 >> 2];
          };
          this.set_refcount = function(refcount) {
            HEAP32[this.ptr >> 2] = refcount;
          };
          this.set_caught = function(caught) {
            caught = caught ? 1 : 0;
            HEAP8[this.ptr + 12 >> 0] = caught;
          };
          this.get_caught = function() {
            return HEAP8[this.ptr + 12 >> 0] != 0;
          };
          this.set_rethrown = function(rethrown) {
            rethrown = rethrown ? 1 : 0;
            HEAP8[this.ptr + 13 >> 0] = rethrown;
          };
          this.get_rethrown = function() {
            return HEAP8[this.ptr + 13 >> 0] != 0;
          };
          this.init = function(type, destructor) {
            this.set_adjusted_ptr(0);
            this.set_type(type);
            this.set_destructor(destructor);
            this.set_refcount(0);
            this.set_caught(false);
            this.set_rethrown(false);
          };
          this.add_ref = function() {
            var value = HEAP32[this.ptr >> 2];
            HEAP32[this.ptr >> 2] = value + 1;
          };
          this.release_ref = function() {
            var prev = HEAP32[this.ptr >> 2];
            HEAP32[this.ptr >> 2] = prev - 1;
            return prev === 1;
          };
          this.set_adjusted_ptr = function(adjustedPtr) {
            HEAPU32[this.ptr + 16 >> 2] = adjustedPtr;
          };
          this.get_adjusted_ptr = function() {
            return HEAPU32[this.ptr + 16 >> 2];
          };
          this.get_exception_ptr = function() {
            var isPointer = ___cxa_is_pointer_type(this.get_type());
            if (isPointer) {
              return HEAPU32[this.excPtr >> 2];
            }
            var adjusted = this.get_adjusted_ptr();
            if (adjusted !== 0) return adjusted;
            return this.excPtr;
          };
        }
        var exceptionLast = 0;
        var uncaughtExceptionCount = 0;
        function ___cxa_throw(ptr, type, destructor) {
          var info = new ExceptionInfo(ptr);
          info.init(type, destructor);
          exceptionLast = ptr;
          uncaughtExceptionCount++;
          throw ptr;
        }
        function __embind_register_bigint(primitiveType, name, size, minRange, maxRange) {
        }
        function getShiftFromSize(size) {
          switch (size) {
            case 1:
              return 0;
            case 2:
              return 1;
            case 4:
              return 2;
            case 8:
              return 3;
            default:
              throw new TypeError("Unknown type size: " + size);
          }
        }
        function embind_init_charCodes() {
          var codes = new Array(256);
          for (var i = 0; i < 256; ++i) {
            codes[i] = String.fromCharCode(i);
          }
          embind_charCodes = codes;
        }
        var embind_charCodes = void 0;
        function readLatin1String(ptr) {
          var ret = "";
          var c = ptr;
          while (HEAPU8[c]) {
            ret += embind_charCodes[HEAPU8[c++]];
          }
          return ret;
        }
        var awaitingDependencies = {};
        var registeredTypes = {};
        var typeDependencies = {};
        var char_0 = 48;
        var char_9 = 57;
        function makeLegalFunctionName(name) {
          if (void 0 === name) {
            return "_unknown";
          }
          name = name.replace(/[^a-zA-Z0-9_]/g, "$");
          var f = name.charCodeAt(0);
          if (f >= char_0 && f <= char_9) {
            return "_" + name;
          }
          return name;
        }
        function createNamedFunction(name, body) {
          name = makeLegalFunctionName(name);
          return { [name]: function() {
            return body.apply(this, arguments);
          } }[name];
        }
        function extendError(baseErrorType, errorName) {
          var errorClass = createNamedFunction(errorName, function(message) {
            this.name = errorName;
            this.message = message;
            var stack = new Error(message).stack;
            if (stack !== void 0) {
              this.stack = this.toString() + "\n" + stack.replace(/^Error(:[^\n]*)?\n/, "");
            }
          });
          errorClass.prototype = Object.create(baseErrorType.prototype);
          errorClass.prototype.constructor = errorClass;
          errorClass.prototype.toString = function() {
            if (this.message === void 0) {
              return this.name;
            } else {
              return this.name + ": " + this.message;
            }
          };
          return errorClass;
        }
        var BindingError = void 0;
        function throwBindingError(message) {
          throw new BindingError(message);
        }
        var InternalError = void 0;
        function throwInternalError(message) {
          throw new InternalError(message);
        }
        function whenDependentTypesAreResolved(myTypes, dependentTypes, getTypeConverters) {
          myTypes.forEach(function(type) {
            typeDependencies[type] = dependentTypes;
          });
          function onComplete(typeConverters2) {
            var myTypeConverters = getTypeConverters(typeConverters2);
            if (myTypeConverters.length !== myTypes.length) {
              throwInternalError("Mismatched type converter count");
            }
            for (var i = 0; i < myTypes.length; ++i) {
              registerType(myTypes[i], myTypeConverters[i]);
            }
          }
          var typeConverters = new Array(dependentTypes.length);
          var unregisteredTypes = [];
          var registered = 0;
          dependentTypes.forEach((dt, i) => {
            if (registeredTypes.hasOwnProperty(dt)) {
              typeConverters[i] = registeredTypes[dt];
            } else {
              unregisteredTypes.push(dt);
              if (!awaitingDependencies.hasOwnProperty(dt)) {
                awaitingDependencies[dt] = [];
              }
              awaitingDependencies[dt].push(() => {
                typeConverters[i] = registeredTypes[dt];
                ++registered;
                if (registered === unregisteredTypes.length) {
                  onComplete(typeConverters);
                }
              });
            }
          });
          if (0 === unregisteredTypes.length) {
            onComplete(typeConverters);
          }
        }
        function registerType(rawType, registeredInstance, options = {}) {
          if (!("argPackAdvance" in registeredInstance)) {
            throw new TypeError("registerType registeredInstance requires argPackAdvance");
          }
          var name = registeredInstance.name;
          if (!rawType) {
            throwBindingError('type "' + name + '" must have a positive integer typeid pointer');
          }
          if (registeredTypes.hasOwnProperty(rawType)) {
            if (options.ignoreDuplicateRegistrations) {
              return;
            } else {
              throwBindingError("Cannot register type '" + name + "' twice");
            }
          }
          registeredTypes[rawType] = registeredInstance;
          delete typeDependencies[rawType];
          if (awaitingDependencies.hasOwnProperty(rawType)) {
            var callbacks = awaitingDependencies[rawType];
            delete awaitingDependencies[rawType];
            callbacks.forEach((cb) => cb());
          }
        }
        function __embind_register_bool(rawType, name, size, trueValue, falseValue) {
          var shift = getShiftFromSize(size);
          name = readLatin1String(name);
          registerType(rawType, { name, "fromWireType": function(wt) {
            return !!wt;
          }, "toWireType": function(destructors, o) {
            return o ? trueValue : falseValue;
          }, "argPackAdvance": 8, "readValueFromPointer": function(pointer) {
            var heap;
            if (size === 1) {
              heap = HEAP8;
            } else if (size === 2) {
              heap = HEAP16;
            } else if (size === 4) {
              heap = HEAP32;
            } else {
              throw new TypeError("Unknown boolean type size: " + name);
            }
            return this["fromWireType"](heap[pointer >> shift]);
          }, destructorFunction: null });
        }
        var emval_free_list = [];
        var emval_handle_array = [{}, { value: void 0 }, { value: null }, { value: true }, { value: false }];
        function __emval_decref(handle) {
          if (handle > 4 && 0 === --emval_handle_array[handle].refcount) {
            emval_handle_array[handle] = void 0;
            emval_free_list.push(handle);
          }
        }
        function count_emval_handles() {
          var count = 0;
          for (var i = 5; i < emval_handle_array.length; ++i) {
            if (emval_handle_array[i] !== void 0) {
              ++count;
            }
          }
          return count;
        }
        function get_first_emval() {
          for (var i = 5; i < emval_handle_array.length; ++i) {
            if (emval_handle_array[i] !== void 0) {
              return emval_handle_array[i];
            }
          }
          return null;
        }
        function init_emval() {
          Module2["count_emval_handles"] = count_emval_handles;
          Module2["get_first_emval"] = get_first_emval;
        }
        var Emval = { toValue: (handle) => {
          if (!handle) {
            throwBindingError("Cannot use deleted val. handle = " + handle);
          }
          return emval_handle_array[handle].value;
        }, toHandle: (value) => {
          switch (value) {
            case void 0:
              return 1;
            case null:
              return 2;
            case true:
              return 3;
            case false:
              return 4;
            default: {
              var handle = emval_free_list.length ? emval_free_list.pop() : emval_handle_array.length;
              emval_handle_array[handle] = { refcount: 1, value };
              return handle;
            }
          }
        } };
        function simpleReadValueFromPointer(pointer) {
          return this["fromWireType"](HEAP32[pointer >> 2]);
        }
        function __embind_register_emval(rawType, name) {
          name = readLatin1String(name);
          registerType(rawType, { name, "fromWireType": function(handle) {
            var rv = Emval.toValue(handle);
            __emval_decref(handle);
            return rv;
          }, "toWireType": function(destructors, value) {
            return Emval.toHandle(value);
          }, "argPackAdvance": 8, "readValueFromPointer": simpleReadValueFromPointer, destructorFunction: null });
        }
        function floatReadValueFromPointer(name, shift) {
          switch (shift) {
            case 2:
              return function(pointer) {
                return this["fromWireType"](HEAPF32[pointer >> 2]);
              };
            case 3:
              return function(pointer) {
                return this["fromWireType"](HEAPF64[pointer >> 3]);
              };
            default:
              throw new TypeError("Unknown float type: " + name);
          }
        }
        function __embind_register_float(rawType, name, size) {
          var shift = getShiftFromSize(size);
          name = readLatin1String(name);
          registerType(rawType, { name, "fromWireType": function(value) {
            return value;
          }, "toWireType": function(destructors, value) {
            return value;
          }, "argPackAdvance": 8, "readValueFromPointer": floatReadValueFromPointer(name, shift), destructorFunction: null });
        }
        function runDestructors(destructors) {
          while (destructors.length) {
            var ptr = destructors.pop();
            var del = destructors.pop();
            del(ptr);
          }
        }
        function craftInvokerFunction(humanName, argTypes, classType, cppInvokerFunc, cppTargetFunc, isAsync) {
          var argCount = argTypes.length;
          if (argCount < 2) {
            throwBindingError("argTypes array size mismatch! Must at least get return value and 'this' types!");
          }
          var isClassMethodFunc = argTypes[1] !== null && classType !== null;
          var needsDestructorStack = false;
          for (var i = 1; i < argTypes.length; ++i) {
            if (argTypes[i] !== null && argTypes[i].destructorFunction === void 0) {
              needsDestructorStack = true;
              break;
            }
          }
          var returns = argTypes[0].name !== "void";
          var expectedArgCount = argCount - 2;
          var argsWired = new Array(expectedArgCount);
          var invokerFuncArgs = [];
          var destructors = [];
          return function() {
            if (arguments.length !== expectedArgCount) {
              throwBindingError("function " + humanName + " called with " + arguments.length + " arguments, expected " + expectedArgCount + " args!");
            }
            destructors.length = 0;
            var thisWired;
            invokerFuncArgs.length = isClassMethodFunc ? 2 : 1;
            invokerFuncArgs[0] = cppTargetFunc;
            if (isClassMethodFunc) {
              thisWired = argTypes[1]["toWireType"](destructors, this);
              invokerFuncArgs[1] = thisWired;
            }
            for (var i2 = 0; i2 < expectedArgCount; ++i2) {
              argsWired[i2] = argTypes[i2 + 2]["toWireType"](destructors, arguments[i2]);
              invokerFuncArgs.push(argsWired[i2]);
            }
            var rv = cppInvokerFunc.apply(null, invokerFuncArgs);
            function onDone(rv2) {
              if (needsDestructorStack) {
                runDestructors(destructors);
              } else {
                for (var i3 = isClassMethodFunc ? 1 : 2; i3 < argTypes.length; i3++) {
                  var param = i3 === 1 ? thisWired : argsWired[i3 - 2];
                  if (argTypes[i3].destructorFunction !== null) {
                    argTypes[i3].destructorFunction(param);
                  }
                }
              }
              if (returns) {
                return argTypes[0]["fromWireType"](rv2);
              }
            }
            return onDone(rv);
          };
        }
        function ensureOverloadTable(proto, methodName, humanName) {
          if (void 0 === proto[methodName].overloadTable) {
            var prevFunc = proto[methodName];
            proto[methodName] = function() {
              if (!proto[methodName].overloadTable.hasOwnProperty(arguments.length)) {
                throwBindingError("Function '" + humanName + "' called with an invalid number of arguments (" + arguments.length + ") - expects one of (" + proto[methodName].overloadTable + ")!");
              }
              return proto[methodName].overloadTable[arguments.length].apply(this, arguments);
            };
            proto[methodName].overloadTable = [];
            proto[methodName].overloadTable[prevFunc.argCount] = prevFunc;
          }
        }
        function exposePublicSymbol(name, value, numArguments) {
          if (Module2.hasOwnProperty(name)) {
            if (void 0 === numArguments || void 0 !== Module2[name].overloadTable && void 0 !== Module2[name].overloadTable[numArguments]) {
              throwBindingError("Cannot register public name '" + name + "' twice");
            }
            ensureOverloadTable(Module2, name, name);
            if (Module2.hasOwnProperty(numArguments)) {
              throwBindingError("Cannot register multiple overloads of a function with the same number of arguments (" + numArguments + ")!");
            }
            Module2[name].overloadTable[numArguments] = value;
          } else {
            Module2[name] = value;
            if (void 0 !== numArguments) {
              Module2[name].numArguments = numArguments;
            }
          }
        }
        function heap32VectorToArray(count, firstElement) {
          var array = [];
          for (var i = 0; i < count; i++) {
            array.push(HEAPU32[firstElement + i * 4 >> 2]);
          }
          return array;
        }
        function replacePublicSymbol(name, value, numArguments) {
          if (!Module2.hasOwnProperty(name)) {
            throwInternalError("Replacing nonexistant public symbol");
          }
          if (void 0 !== Module2[name].overloadTable && void 0 !== numArguments) {
            Module2[name].overloadTable[numArguments] = value;
          } else {
            Module2[name] = value;
            Module2[name].argCount = numArguments;
          }
        }
        function dynCallLegacy(sig, ptr, args) {
          var f = Module2["dynCall_" + sig];
          return args && args.length ? f.apply(null, [ptr].concat(args)) : f.call(null, ptr);
        }
        var wasmTableMirror = [];
        function getWasmTableEntry(funcPtr) {
          var func = wasmTableMirror[funcPtr];
          if (!func) {
            if (funcPtr >= wasmTableMirror.length) wasmTableMirror.length = funcPtr + 1;
            wasmTableMirror[funcPtr] = func = wasmTable.get(funcPtr);
          }
          return func;
        }
        function dynCall(sig, ptr, args) {
          if (sig.includes("j")) {
            return dynCallLegacy(sig, ptr, args);
          }
          var rtn = getWasmTableEntry(ptr).apply(null, args);
          return rtn;
        }
        function getDynCaller(sig, ptr) {
          var argCache = [];
          return function() {
            argCache.length = 0;
            Object.assign(argCache, arguments);
            return dynCall(sig, ptr, argCache);
          };
        }
        function embind__requireFunction(signature, rawFunction) {
          signature = readLatin1String(signature);
          function makeDynCaller() {
            if (signature.includes("j")) {
              return getDynCaller(signature, rawFunction);
            }
            return getWasmTableEntry(rawFunction);
          }
          var fp = makeDynCaller();
          if (typeof fp != "function") {
            throwBindingError("unknown function pointer with signature " + signature + ": " + rawFunction);
          }
          return fp;
        }
        var UnboundTypeError = void 0;
        function getTypeName(type) {
          var ptr = ___getTypeName(type);
          var rv = readLatin1String(ptr);
          _free(ptr);
          return rv;
        }
        function throwUnboundTypeError(message, types) {
          var unboundTypes = [];
          var seen = {};
          function visit(type) {
            if (seen[type]) {
              return;
            }
            if (registeredTypes[type]) {
              return;
            }
            if (typeDependencies[type]) {
              typeDependencies[type].forEach(visit);
              return;
            }
            unboundTypes.push(type);
            seen[type] = true;
          }
          types.forEach(visit);
          throw new UnboundTypeError(message + ": " + unboundTypes.map(getTypeName).join([", "]));
        }
        function __embind_register_function(name, argCount, rawArgTypesAddr, signature, rawInvoker, fn, isAsync) {
          var argTypes = heap32VectorToArray(argCount, rawArgTypesAddr);
          name = readLatin1String(name);
          rawInvoker = embind__requireFunction(signature, rawInvoker);
          exposePublicSymbol(name, function() {
            throwUnboundTypeError("Cannot call " + name + " due to unbound types", argTypes);
          }, argCount - 1);
          whenDependentTypesAreResolved([], argTypes, function(argTypes2) {
            var invokerArgsArray = [argTypes2[0], null].concat(argTypes2.slice(1));
            replacePublicSymbol(name, craftInvokerFunction(name, invokerArgsArray, null, rawInvoker, fn, isAsync), argCount - 1);
            return [];
          });
        }
        function integerReadValueFromPointer(name, shift, signed) {
          switch (shift) {
            case 0:
              return signed ? function readS8FromPointer(pointer) {
                return HEAP8[pointer];
              } : function readU8FromPointer(pointer) {
                return HEAPU8[pointer];
              };
            case 1:
              return signed ? function readS16FromPointer(pointer) {
                return HEAP16[pointer >> 1];
              } : function readU16FromPointer(pointer) {
                return HEAPU16[pointer >> 1];
              };
            case 2:
              return signed ? function readS32FromPointer(pointer) {
                return HEAP32[pointer >> 2];
              } : function readU32FromPointer(pointer) {
                return HEAPU32[pointer >> 2];
              };
            default:
              throw new TypeError("Unknown integer type: " + name);
          }
        }
        function __embind_register_integer(primitiveType, name, size, minRange, maxRange) {
          name = readLatin1String(name);
          if (maxRange === -1) {
            maxRange = 4294967295;
          }
          var shift = getShiftFromSize(size);
          var fromWireType = (value) => value;
          if (minRange === 0) {
            var bitshift = 32 - 8 * size;
            fromWireType = (value) => value << bitshift >>> bitshift;
          }
          var isUnsignedType = name.includes("unsigned");
          var checkAssertions = (value, toTypeName) => {
          };
          var toWireType;
          if (isUnsignedType) {
            toWireType = function(destructors, value) {
              checkAssertions(value, this.name);
              return value >>> 0;
            };
          } else {
            toWireType = function(destructors, value) {
              checkAssertions(value, this.name);
              return value;
            };
          }
          registerType(primitiveType, { name, "fromWireType": fromWireType, "toWireType": toWireType, "argPackAdvance": 8, "readValueFromPointer": integerReadValueFromPointer(name, shift, minRange !== 0), destructorFunction: null });
        }
        function __embind_register_memory_view(rawType, dataTypeIndex, name) {
          var typeMapping = [Int8Array, Uint8Array, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array];
          var TA = typeMapping[dataTypeIndex];
          function decodeMemoryView(handle) {
            handle = handle >> 2;
            var heap = HEAPU32;
            var size = heap[handle];
            var data = heap[handle + 1];
            return new TA(heap.buffer, data, size);
          }
          name = readLatin1String(name);
          registerType(rawType, { name, "fromWireType": decodeMemoryView, "argPackAdvance": 8, "readValueFromPointer": decodeMemoryView }, { ignoreDuplicateRegistrations: true });
        }
        function __embind_register_std_string(rawType, name) {
          name = readLatin1String(name);
          var stdStringIsUTF8 = name === "std::string";
          registerType(rawType, { name, "fromWireType": function(value) {
            var length = HEAPU32[value >> 2];
            var payload = value + 4;
            var str;
            if (stdStringIsUTF8) {
              var decodeStartPtr = payload;
              for (var i = 0; i <= length; ++i) {
                var currentBytePtr = payload + i;
                if (i == length || HEAPU8[currentBytePtr] == 0) {
                  var maxRead = currentBytePtr - decodeStartPtr;
                  var stringSegment = UTF8ToString(decodeStartPtr, maxRead);
                  if (str === void 0) {
                    str = stringSegment;
                  } else {
                    str += String.fromCharCode(0);
                    str += stringSegment;
                  }
                  decodeStartPtr = currentBytePtr + 1;
                }
              }
            } else {
              var a = new Array(length);
              for (var i = 0; i < length; ++i) {
                a[i] = String.fromCharCode(HEAPU8[payload + i]);
              }
              str = a.join("");
            }
            _free(value);
            return str;
          }, "toWireType": function(destructors, value) {
            if (value instanceof ArrayBuffer) {
              value = new Uint8Array(value);
            }
            var length;
            var valueIsOfTypeString = typeof value == "string";
            if (!(valueIsOfTypeString || value instanceof Uint8Array || value instanceof Uint8ClampedArray || value instanceof Int8Array)) {
              throwBindingError("Cannot pass non-string to std::string");
            }
            if (stdStringIsUTF8 && valueIsOfTypeString) {
              length = lengthBytesUTF8(value);
            } else {
              length = value.length;
            }
            var base = _malloc(4 + length + 1);
            var ptr = base + 4;
            HEAPU32[base >> 2] = length;
            if (stdStringIsUTF8 && valueIsOfTypeString) {
              stringToUTF8(value, ptr, length + 1);
            } else {
              if (valueIsOfTypeString) {
                for (var i = 0; i < length; ++i) {
                  var charCode = value.charCodeAt(i);
                  if (charCode > 255) {
                    _free(ptr);
                    throwBindingError("String has UTF-16 code units that do not fit in 8 bits");
                  }
                  HEAPU8[ptr + i] = charCode;
                }
              } else {
                for (var i = 0; i < length; ++i) {
                  HEAPU8[ptr + i] = value[i];
                }
              }
            }
            if (destructors !== null) {
              destructors.push(_free, base);
            }
            return base;
          }, "argPackAdvance": 8, "readValueFromPointer": simpleReadValueFromPointer, destructorFunction: function(ptr) {
            _free(ptr);
          } });
        }
        function UTF16ToString(ptr, maxBytesToRead) {
          var str = "";
          for (var i = 0; !(i >= maxBytesToRead / 2); ++i) {
            var codeUnit = HEAP16[ptr + i * 2 >> 1];
            if (codeUnit == 0) break;
            str += String.fromCharCode(codeUnit);
          }
          return str;
        }
        function stringToUTF16(str, outPtr, maxBytesToWrite) {
          if (maxBytesToWrite === void 0) {
            maxBytesToWrite = 2147483647;
          }
          if (maxBytesToWrite < 2) return 0;
          maxBytesToWrite -= 2;
          var startPtr = outPtr;
          var numCharsToWrite = maxBytesToWrite < str.length * 2 ? maxBytesToWrite / 2 : str.length;
          for (var i = 0; i < numCharsToWrite; ++i) {
            var codeUnit = str.charCodeAt(i);
            HEAP16[outPtr >> 1] = codeUnit;
            outPtr += 2;
          }
          HEAP16[outPtr >> 1] = 0;
          return outPtr - startPtr;
        }
        function lengthBytesUTF16(str) {
          return str.length * 2;
        }
        function UTF32ToString(ptr, maxBytesToRead) {
          var i = 0;
          var str = "";
          while (!(i >= maxBytesToRead / 4)) {
            var utf32 = HEAP32[ptr + i * 4 >> 2];
            if (utf32 == 0) break;
            ++i;
            if (utf32 >= 65536) {
              var ch = utf32 - 65536;
              str += String.fromCharCode(55296 | ch >> 10, 56320 | ch & 1023);
            } else {
              str += String.fromCharCode(utf32);
            }
          }
          return str;
        }
        function stringToUTF32(str, outPtr, maxBytesToWrite) {
          if (maxBytesToWrite === void 0) {
            maxBytesToWrite = 2147483647;
          }
          if (maxBytesToWrite < 4) return 0;
          var startPtr = outPtr;
          var endPtr = startPtr + maxBytesToWrite - 4;
          for (var i = 0; i < str.length; ++i) {
            var codeUnit = str.charCodeAt(i);
            if (codeUnit >= 55296 && codeUnit <= 57343) {
              var trailSurrogate = str.charCodeAt(++i);
              codeUnit = 65536 + ((codeUnit & 1023) << 10) | trailSurrogate & 1023;
            }
            HEAP32[outPtr >> 2] = codeUnit;
            outPtr += 4;
            if (outPtr + 4 > endPtr) break;
          }
          HEAP32[outPtr >> 2] = 0;
          return outPtr - startPtr;
        }
        function lengthBytesUTF32(str) {
          var len = 0;
          for (var i = 0; i < str.length; ++i) {
            var codeUnit = str.charCodeAt(i);
            if (codeUnit >= 55296 && codeUnit <= 57343) ++i;
            len += 4;
          }
          return len;
        }
        function __embind_register_std_wstring(rawType, charSize, name) {
          name = readLatin1String(name);
          var decodeString, encodeString, getHeap, lengthBytesUTF, shift;
          if (charSize === 2) {
            decodeString = UTF16ToString;
            encodeString = stringToUTF16;
            lengthBytesUTF = lengthBytesUTF16;
            getHeap = () => HEAPU16;
            shift = 1;
          } else if (charSize === 4) {
            decodeString = UTF32ToString;
            encodeString = stringToUTF32;
            lengthBytesUTF = lengthBytesUTF32;
            getHeap = () => HEAPU32;
            shift = 2;
          }
          registerType(rawType, { name, "fromWireType": function(value) {
            var length = HEAPU32[value >> 2];
            var HEAP = getHeap();
            var str;
            var decodeStartPtr = value + 4;
            for (var i = 0; i <= length; ++i) {
              var currentBytePtr = value + 4 + i * charSize;
              if (i == length || HEAP[currentBytePtr >> shift] == 0) {
                var maxReadBytes = currentBytePtr - decodeStartPtr;
                var stringSegment = decodeString(decodeStartPtr, maxReadBytes);
                if (str === void 0) {
                  str = stringSegment;
                } else {
                  str += String.fromCharCode(0);
                  str += stringSegment;
                }
                decodeStartPtr = currentBytePtr + charSize;
              }
            }
            _free(value);
            return str;
          }, "toWireType": function(destructors, value) {
            if (!(typeof value == "string")) {
              throwBindingError("Cannot pass non-string to C++ string type " + name);
            }
            var length = lengthBytesUTF(value);
            var ptr = _malloc(4 + length + charSize);
            HEAPU32[ptr >> 2] = length >> shift;
            encodeString(value, ptr + 4, length + charSize);
            if (destructors !== null) {
              destructors.push(_free, ptr);
            }
            return ptr;
          }, "argPackAdvance": 8, "readValueFromPointer": simpleReadValueFromPointer, destructorFunction: function(ptr) {
            _free(ptr);
          } });
        }
        function __embind_register_void(rawType, name) {
          name = readLatin1String(name);
          registerType(rawType, { isVoid: true, name, "argPackAdvance": 0, "fromWireType": function() {
            return void 0;
          }, "toWireType": function(destructors, o) {
            return void 0;
          } });
        }
        var emval_symbols = {};
        function getStringOrSymbol(address) {
          var symbol = emval_symbols[address];
          if (symbol === void 0) {
            return readLatin1String(address);
          }
          return symbol;
        }
        function emval_get_global() {
          if (typeof globalThis == "object") {
            return globalThis;
          }
          function testGlobal(obj) {
            obj["$$$embind_global$$$"] = obj;
            var success = typeof $$$embind_global$$$ == "object" && obj["$$$embind_global$$$"] == obj;
            if (!success) {
              delete obj["$$$embind_global$$$"];
            }
            return success;
          }
          if (typeof $$$embind_global$$$ == "object") {
            return $$$embind_global$$$;
          }
          if (typeof global == "object" && testGlobal(global)) {
            $$$embind_global$$$ = global;
          } else if (typeof self == "object" && testGlobal(self)) {
            $$$embind_global$$$ = self;
          }
          if (typeof $$$embind_global$$$ == "object") {
            return $$$embind_global$$$;
          }
          throw Error("unable to get global object.");
        }
        function __emval_get_global(name) {
          if (name === 0) {
            return Emval.toHandle(emval_get_global());
          } else {
            name = getStringOrSymbol(name);
            return Emval.toHandle(emval_get_global()[name]);
          }
        }
        function __emval_incref(handle) {
          if (handle > 4) {
            emval_handle_array[handle].refcount += 1;
          }
        }
        function requireRegisteredType(rawType, humanName) {
          var impl = registeredTypes[rawType];
          if (void 0 === impl) {
            throwBindingError(humanName + " has unknown type " + getTypeName(rawType));
          }
          return impl;
        }
        function craftEmvalAllocator(argCount) {
          var argsList = new Array(argCount + 1);
          return function(constructor, argTypes, args) {
            argsList[0] = constructor;
            for (var i = 0; i < argCount; ++i) {
              var argType = requireRegisteredType(HEAPU32[argTypes + i * 4 >> 2], "parameter " + i);
              argsList[i + 1] = argType["readValueFromPointer"](args);
              args += argType["argPackAdvance"];
            }
            var obj = new (constructor.bind.apply(constructor, argsList))();
            return Emval.toHandle(obj);
          };
        }
        var emval_newers = {};
        function __emval_new(handle, argCount, argTypes, args) {
          handle = Emval.toValue(handle);
          var newer = emval_newers[argCount];
          if (!newer) {
            newer = craftEmvalAllocator(argCount);
            emval_newers[argCount] = newer;
          }
          return newer(handle, argTypes, args);
        }
        function _abort() {
          abort("");
        }
        function _emscripten_memcpy_big(dest, src, num) {
          HEAPU8.copyWithin(dest, src, src + num);
        }
        function getHeapMax() {
          return 2147483648;
        }
        function emscripten_realloc_buffer(size) {
          var b = wasmMemory.buffer;
          try {
            wasmMemory.grow(size - b.byteLength + 65535 >>> 16);
            updateMemoryViews();
            return 1;
          } catch (e) {
          }
        }
        function _emscripten_resize_heap(requestedSize) {
          var oldSize = HEAPU8.length;
          requestedSize = requestedSize >>> 0;
          var maxHeapSize = getHeapMax();
          if (requestedSize > maxHeapSize) {
            return false;
          }
          let alignUp = (x, multiple) => x + (multiple - x % multiple) % multiple;
          for (var cutDown = 1; cutDown <= 4; cutDown *= 2) {
            var overGrownHeapSize = oldSize * (1 + 0.2 / cutDown);
            overGrownHeapSize = Math.min(overGrownHeapSize, requestedSize + 100663296);
            var newSize = Math.min(maxHeapSize, alignUp(Math.max(requestedSize, overGrownHeapSize), 65536));
            var replacement = emscripten_realloc_buffer(newSize);
            if (replacement) {
              return true;
            }
          }
          return false;
        }
        embind_init_charCodes();
        BindingError = Module2["BindingError"] = extendError(Error, "BindingError");
        InternalError = Module2["InternalError"] = extendError(Error, "InternalError");
        init_emval();
        UnboundTypeError = Module2["UnboundTypeError"] = extendError(Error, "UnboundTypeError");
        var wasmImports = { "n": ___cxa_throw, "o": __embind_register_bigint, "l": __embind_register_bool, "r": __embind_register_emval, "k": __embind_register_float, "c": __embind_register_function, "b": __embind_register_integer, "a": __embind_register_memory_view, "g": __embind_register_std_string, "f": __embind_register_std_wstring, "m": __embind_register_void, "d": __emval_decref, "e": __emval_get_global, "i": __emval_incref, "h": __emval_new, "j": _abort, "q": _emscripten_memcpy_big, "p": _emscripten_resize_heap };
        var asm = createWasm();
        var ___wasm_call_ctors = function() {
          return (___wasm_call_ctors = Module2["asm"]["t"]).apply(null, arguments);
        };
        var _malloc = function() {
          return (_malloc = Module2["asm"]["u"]).apply(null, arguments);
        };
        var _free = function() {
          return (_free = Module2["asm"]["v"]).apply(null, arguments);
        };
        var ___getTypeName = Module2["___getTypeName"] = function() {
          return (___getTypeName = Module2["___getTypeName"] = Module2["asm"]["w"]).apply(null, arguments);
        };
        var __embind_initialize_bindings = Module2["__embind_initialize_bindings"] = function() {
          return (__embind_initialize_bindings = Module2["__embind_initialize_bindings"] = Module2["asm"]["x"]).apply(null, arguments);
        };
        var ___errno_location = function() {
          return (___errno_location = Module2["asm"]["__errno_location"]).apply(null, arguments);
        };
        var ___cxa_is_pointer_type = function() {
          return (___cxa_is_pointer_type = Module2["asm"]["z"]).apply(null, arguments);
        };
        var calledRun;
        dependenciesFulfilled = function runCaller() {
          if (!calledRun) run();
          if (!calledRun) dependenciesFulfilled = runCaller;
        };
        function run() {
          if (runDependencies > 0) {
            return;
          }
          preRun();
          if (runDependencies > 0) {
            return;
          }
          function doRun() {
            if (calledRun) return;
            calledRun = true;
            Module2["calledRun"] = true;
            if (ABORT) return;
            initRuntime();
            readyPromiseResolve(Module2);
            if (Module2["onRuntimeInitialized"]) Module2["onRuntimeInitialized"]();
            postRun();
          }
          if (Module2["setStatus"]) {
            Module2["setStatus"]("Running...");
            setTimeout(function() {
              setTimeout(function() {
                Module2["setStatus"]("");
              }, 1);
              doRun();
            }, 1);
          } else {
            doRun();
          }
        }
        if (Module2["preInit"]) {
          if (typeof Module2["preInit"] == "function") Module2["preInit"] = [Module2["preInit"]];
          while (Module2["preInit"].length > 0) {
            Module2["preInit"].pop()();
          }
        }
        run();
        return Module2.ready;
      });
    })();
    webp_dec_default = Module;
  }
});

// node_modules/@jsquash/webp/utils.js
function initEmscriptenModule(moduleFactory, wasmModule, moduleOptionOverrides = {}) {
  let instantiateWasm;
  if (wasmModule) {
    instantiateWasm = (imports, callback) => {
      const instance = new WebAssembly.Instance(wasmModule, imports);
      callback(instance);
      return instance.exports;
    };
  }
  return moduleFactory({
    // Just to be safe, don't automatically invoke any wasm functions
    noInitialRun: true,
    instantiateWasm,
    ...moduleOptionOverrides
  });
}
var init_utils = __esm({
  "node_modules/@jsquash/webp/utils.js"() {
  }
});

// node_modules/@jsquash/webp/decode.js
var decode_exports = {};
__export(decode_exports, {
  default: () => decode,
  init: () => init
});
async function init(module2, moduleOptionOverrides) {
  let actualModule = module2;
  let actualOptions = moduleOptionOverrides;
  if (arguments.length === 1 && !(module2 instanceof WebAssembly.Module)) {
    actualModule = void 0;
    actualOptions = module2;
  }
  emscriptenModule = initEmscriptenModule(webp_dec_default, actualModule, actualOptions);
}
async function decode(buffer) {
  if (!emscriptenModule)
    init();
  const module2 = await emscriptenModule;
  const result = module2.decode(buffer);
  if (!result)
    throw new Error("Decoding error");
  return result;
}
var emscriptenModule;
var init_decode = __esm({
  "node_modules/@jsquash/webp/decode.js"() {
    init_webp_dec();
    init_utils();
  }
});

// normalize.cjs
var { readFile } = require("node:fs/promises");
var { join } = require("node:path");
var { MathUtils, NodeIO } = require_dist();
var { ALL_EXTENSIONS } = require_dist2();
var { createDecoderModule } = require_draco3dgltf();
var { MeshoptDecoder: MeshoptDecoder2 } = (init_meshoptimizer(), __toCommonJS(meshoptimizer_exports));
var { PNG } = require_png();
var { default: decodeWebp, init: initWebp } = (init_decode(), __toCommonJS(decode_exports));
var converted = /* @__PURE__ */ new Set([
  "KHR_draco_mesh_compression",
  "EXT_meshopt_compression",
  "EXT_texture_webp",
  "KHR_mesh_quantization"
]);
function dequantizeMesh(document2) {
  const extensions = document2.getRoot().listExtensionsUsed();
  if (!extensions.some((extension) => extension.extensionName === "KHR_mesh_quantization")) return;
  const visited = /* @__PURE__ */ new Set();
  for (const mesh of document2.getRoot().listMeshes()) {
    for (const primitive of mesh.listPrimitives()) {
      for (const target of [primitive, ...primitive.listTargets()]) {
        for (const semantic of target.listSemantics()) {
          if (!/^(POSITION|NORMAL|TANGENT|TEXCOORD_\d+)$/.test(semantic)) continue;
          const accessor = target.getAttribute(semantic);
          if (visited.has(accessor)) continue;
          visited.add(accessor);
          const source = accessor.getArray();
          if (!source || source instanceof Float32Array) continue;
          const type = accessor.getComponentType();
          const values = accessor.getNormalized() ? Float32Array.from(source, (value) => MathUtils.decodeNormalizedInt(value, type)) : Float32Array.from(source);
          accessor.setArray(values).setNormalized(false);
        }
      }
    }
  }
}
async function normalize(input, output) {
  const [dracoWasm, webpWasm] = await Promise.all([
    readFile(join(__dirname, "draco_decoder_gltf.wasm")),
    readFile(join(__dirname, "webp_dec.wasm"))
  ]);
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    "draco3d.decoder": await createDecoderModule({ wasmBinary: dracoWasm }),
    "meshopt.decoder": MeshoptDecoder2
  });
  await MeshoptDecoder2.ready;
  const document2 = await io.read(input);
  dequantizeMesh(document2);
  const images = document2.getRoot().listTextures().filter((texture) => texture.getMimeType() === "image/webp");
  if (images.length) {
    const wasm = await WebAssembly.compile(webpWasm);
    await initWebp(wasm);
    for (const texture of images) {
      const data = await decodeWebp(texture.getImage());
      texture.setImage(PNG.sync.write({
        width: data.width,
        height: data.height,
        data: Buffer.from(data.data)
      })).setMimeType("image/png");
    }
  }
  for (const extension of document2.getRoot().listExtensionsUsed()) {
    if (converted.has(extension.extensionName)) extension.dispose();
  }
  await io.write(output, document2);
}
normalize(process.argv[2], process.argv[3]).catch((error) => {
  process.stderr.write(String(error.message || error) + "\n");
  process.exitCode = 1;
});
