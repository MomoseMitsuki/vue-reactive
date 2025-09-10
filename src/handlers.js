import { track,trigger,pauseTracking,resumeTracking } from "./effect"
import { isObject,hasChanged } from "./utils"
import { reactive } from "./reactive"
import { TrackOpTypes,TriggerOpTypes } from "./operations"
const arrayInstrumentations = {}
const RAW = Symbol('raw');
(['includes','indexOf','lastIndexof']).forEach((key) => {
    arrayInstrumentations[key] = function(args){
        // 1. 正常找  this -> proxy
        const res = Array.prototype[key].apply(this,args)
        // 2. 找不到,找原始对象   this -> 原始对象
        if(res < 0 || res === false){
            return Array.prototype[key].apply(this[RAW],args)
        }
        return res
    }
});
(['push','pop','shift','unshift','splice']).forEach((key) => {
    arrayInstrumentations[key] = function(...args){
        pauseTracking()     // 暂停依赖收集
        const res = Array.prototype[key].apply(this,args)
        resumeTracking()     // 恢复依赖收集
        return res
    }
});
function get(target,key,recevier) {
    if(key === RAW){
        return target
    }
    // 依赖收集
    track(target,TrackOpTypes.GET,key)
    if(arrayInstrumentations.hasOwnProperty(key) && Array.isArray(target)){
        return arrayInstrumentations[key]
    }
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
    const oldLen = Array.isArray(target) ? target.length : void 0
    const result = Reflect.set(target,key,value,recevier)
    if(!result) return result
    const newLen = Array.isArray(target) ? target.length : void 0
    if(hasChanged(oldValue,value) || type === TriggerOpTypes.ADD){
        trigger(target,type,key)    // 派发更新
        if(Array.isArray(target) && oldLen !== newLen){
            if(key !== 'length'){
                trigger(target,TriggerOpTypes.SET,'length')
            } else {
                // 找到被删除的下标,依次派发更新
                for(let i = 0;i < oldLen;i++){
                    trigger(target,TriggerOpTypes.DELETE,i.toString())
                }
            }
        }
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