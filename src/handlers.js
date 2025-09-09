import { track,trigger } from "./effect"
import { isObject,hasChanged } from "./utils"
import { reactive } from "./reactive"
import { TrackOpTypes,TriggerOpTypes } from "./operations"
function get(target,key,recevier) {
    // 依赖收集
    track(target,TrackOpTypes.GET,key)
    const result = Reflect.get(target,key,recevier)   // 返回对象的相应属性值
    if(isObject(result)){
        return reactive(result)
    }
    return result
}
function set(target,key,value,recevier) {
    const type = target.hasOwnProperty(key) 
        ? TriggerOpTypes.SET 
        : TriggerOpTypes.ADD
    const oldValue = target[key]
    const result = Reflect.set(target,key,value,recevier)
    if(!result) return result
    if(hasChanged(oldValue,value) || type === TriggerOpTypes.ADD){
        trigger(target,type,key)    // 派发更新
    }
    return result  // 设置对象的相应属性
}
function has(target,key){
    track(target,TrackOpTypes.HAS,key)
    return Reflect.has(target,key)
}
function ownKeys(target){
    track(target,TrackOpTypes.ITERATE)
    return Reflect.ownKeys(target)
}
function deleteProperty(target,key){
    const hadKey = target.hasOwnProperty(key)
    const result = Reflect.defineProperty(target,key)
    if(hadKey && result){
        trigger(target,TriggerOpTypes.DELETE,key)
    }
    return result
}
export const handlers = {
    get,set,has,ownKeys,deleteProperty
}