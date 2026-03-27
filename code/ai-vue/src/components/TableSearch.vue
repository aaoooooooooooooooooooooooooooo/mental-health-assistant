<!-- 用于实现知识文章部分的查询表单 -->
<template>
    <el-form ref="ruleFormRef">
        <!-- el-row,el-col实现栅格系统 -->
        <el-row :gutter="24">
            <template v-for="item in forItem" :key="item.prop">
                <el-col :xs="24" :sm="12" :md="8" :lg="6" :xl="4">
                    <el-form-item :label="item.label" :prop="item.prop">
                    <!--渲染表单元素-->
                    <!-- 动态组件component -->
                    <component v-model="formData[item.prop]" :is="isComp(item.comp)" :placeholder="item.placeholder">
                        <el-option v-if="item.comp === 'select'" label="全部" value=""></el-option>
                        <el-option 
                            v-if="item.comp === 'select' && item.options"
                            v-for="option in item.options"
                            :key="option.value"
                            :label="option.label"
                            :value="option.value"/>
                    </component>
                    </el-form-item>
                </el-col>
            </template>
        </el-row>
        <el-row>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button type="primary" @click="handleReset">重置</el-button>
        </el-row>
    </el-form>
</template>
   
<script setup>
import { ref } from 'vue'

const emit = defineEmits(['search'])

const props = defineProps({
    forItem:{
        type:Array,
        default:()=>[]
    }
})

const ruleFormRef = ref()
const formData = ref({})

const isComp = (comp) => {
    return {
        input:'el-input',
        select:'el-select',
    }[comp]
}

const handleSearch = () => {
    console.log(formData.value)
    emit('search', formData.value)
}

//重置表单数据
const handleReset = () => {
    if (ruleFormRef.value) {
        ruleFormRef.value.resetFields()
    }
}
</script>