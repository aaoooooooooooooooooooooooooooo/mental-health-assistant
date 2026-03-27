<template>
    <div class="page-head">
        <p class ="page-title">{{ props.title }}</p>
        <div class="action-btn">
            <!--具名插槽，操作按钮-->
            <slot name="buttons"></slot>
        </div>
    </div>
</template>

<script setup>
// 接收父组件传递的title属性
// 并在组件中使用
// 定义props对象，接收title属性
// 并在组件中使用props.title

const props =defineProps({
    title: {
        type: String,
        default: '页面标题'
    }
})
</script>

<style lang="scss" scoped>
.page-head {
    display: flex;
    align-items:center;
    justify-content:space-between;
    .page-title {
        font-size: 18px;
        font-weight: bold;
        color: #333;

    }
}
</style>
