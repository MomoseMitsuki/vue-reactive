// 监听数据的读取和修改
import { isObject } from "./utils"
import { handlers } from "./handlers"
const targetMap = new WeakMap()
export function reactive(target){
    if(!isObject(target)){
        console.log(`[Vue warn] value cannot be made reactive: ${target}`)
        return target
    }
    if(targetMap.has(target)){
        return target.get(target)
    }
    const proxy = new Proxy(target,handlers)
    targetMap.set(target,proxy)
    return proxy
}