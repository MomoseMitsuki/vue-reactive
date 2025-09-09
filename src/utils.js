export function isObject(value){
    return typeof value === "Object" && value !== null
}

export function hasChanged(oldValue,newValue){
    return !Object.is(oldValue,newValue)
}