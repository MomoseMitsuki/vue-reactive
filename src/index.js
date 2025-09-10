import { reactive } from "vue";

const state = reactive({
    a:1,
    b:2,
    get func(){
        console.log(this.a)
        return this.a + this.b
    }
})
state.func
state.a++
state.func
state.func
console.log(state.func)