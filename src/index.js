import { effect } from "./effect";
import { ref } from "./ref"
import { computed } from "./computed";
import { reactive } from "vue";
const state = reactive({
    a:1,b:2
})
effect(()=> {
    console.log('effect',state.value)
})
const sum = {
    
}
