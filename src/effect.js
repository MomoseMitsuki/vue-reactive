// 数据和函数处理对应关系

import { TrackOpTypes } from "./operations"

// 依赖收集
export function track(target,type,key){
    if(type === TrackOpTypes.ITERATE){
        console.log(`【${type}】`)
        return
    }
    console.log(`【${type}】:${key}`)
}
// 派发更新
export function trigger(target,type,key){
    console.log(`【${type}】:${key}`)
}