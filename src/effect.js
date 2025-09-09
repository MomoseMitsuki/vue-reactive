// 数据和函数建立对应关系
// 依赖收集
export function track(target,key){
    console.log(`依赖收集:${key}`)
}
// 派发更新
export function trigger(target,key){
    console.log(`派发更新:${key}`)
}