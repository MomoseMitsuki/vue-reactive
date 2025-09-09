import { reactive } from "vue";
const obj = {a:1}
const a = reactive(obj)
console.log(a[Symbol.hasInstance] instanceof Proxy)
