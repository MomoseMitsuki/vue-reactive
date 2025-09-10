// 数据和函数处理对应关系
import { TrackOpTypes } from "./operations"

let shouldTrack = true
export function pauseTracking(){
    shouldTrack = false
}

export function resumeTracking(){
    shouldTrack = true
}
// 依赖收集
export function track(target,type,key){
    if(!shouldTrack)    return
    if(type === TrackOpTypes.ITERATE){
        console.log(`【${type}】`)
        return
    }
    console.log(`【${type}】:`,key)
}
// 派发更新
export function trigger(target,type,key){
    console.log(`【${type}】:`,key)
}