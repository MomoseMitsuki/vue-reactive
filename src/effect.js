// 数据和函数处理对应关系
import { TrackOpTypes,TriggerOpTypes } from "./operations"
const targetMap = new WeakMap()
const ITERATE_KEY = Symbol('iterate')
let activeEffect = void 0
const effectStack = []     // 如果函数是effect嵌套,则会丢失外层函数,我们用 栈 来模拟函数执行栈
let shouldTrack = true
export function pauseTracking(){
    shouldTrack = false
}

export function resumeTracking(){
    shouldTrack = true
}

export function effect(fn,options = {}){
    const { lazy = false } = options
    const effectFn = () => {
        try {
            activeEffect = effectFn
            effectStack.push(effectFn)
            return fn()
        } finally {
            effectStack.pop()
            activeEffect = effectStack[effectStack.length - 1]    // 指向栈顶的函数
        }
    }
    effectFn.deps = []
    effectFn.options = options
    if(!lazy){
        effectFn()
    }
    return effectFn
}
export function cleanup(effectFn){
    const { deps } = effectFn
    if(!deps.length)  return
    for(const dep of deps){
        dep.delete(effectFn)
    }
    deps.length = 0
}
// 依赖收集
export function track(target,type,key){
    if(!shouldTrack || !activeEffect)    return
    let propMap = targetMap.get(target)
    if(!propMap){
        propMap = new Map()
        targetMap.set(target,propMap)
    }
    if(type === TrackOpTypes.ITERATE){
        key =  ITERATE_KEY
    }
    let typeMap = propMap.get(key)
    if(!typeMap){
        typeMap = new Map()
        propMap.set(key,typeMap)
    }
    let depSet = typeMap.get(key)
    if(!depSet){
        depSet = new Set()
        typeMap.set(key,depSet)
    }
    if(!depSet.has(activeEffect)){
        depSet.add(activeEffect)
        activeEffect.deps.push(depSet)
    }
    console.log(activeEffect)
    if(type === TrackOpTypes.ITERATE){
        console.log(`【${type}】`)
        return
    }
    console.log(`【${type}】:`,key)
}
// 派发更新
export function trigger(target,type,key){
    const effectFns = getEffectFns(target,type,key)
    if(!effectFns){
        return
    }
    for(const effectFn of effectFns){
        if(effectFn === activeEffect){
            continue    // 不能进行依赖收集和派发更新同一个函数(state.a++导致effectStack溢出)
        }
        if(effectFn.options.scheduler){
            effectFn.options.scheduler(effect)
        } else {
            effectFn()
        }
    }
}

function getEffectFns(target,type,key){
    const propMap = targetMap.get(target)
    if(!propMap)  return
    const keys = [key]
    if(type === TriggerOpTypes.ADD && type === TriggerOpTypes.DELETE){
        keys.push(ITERATE_KEY)
    }
    const effectFns = new Set()
    const triggerTypeMap = {
        [TriggerOpTypes.SET]:[TrackOpTypes.GET],
        [TriggerOpTypes.ADD]:[
            TrackOpTypes.GET,
            TrackOpTypes.HAS,
            TrackOpTypes.ITERATE
        ],
        [TriggerOpTypes.DELETE]:[
            TrackOpTypes.GET,
            TrackOpTypes.HAS,
            TrackOpTypes.ITERATE
        ],
    }
    for(const key of keys){
        const typeMap = propMap.get(key)
        if(!typeMap)  continue
        const trackTypes = triggerTypeMap[type]
        for(const trackType of trackTypes){
            const dep = typeMap.get(trackType)
            if(!dep) continue
            for(const effectFn of dep){
                effectFns.add(effectFn)
            }
        }
    }
    return effectFns
}