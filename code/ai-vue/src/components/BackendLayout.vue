<template>
  <!-- 模板内容将在这里渲染 -->
     <div class="backen-layout">
        <el-container class ="main-container">
            <Sidebar />
            <el-container>
                <el-header>
                    <Navbar />
                </el-header>
                <el-main>
                    <router-view class="content-container"></router-view>
                </el-main>
            </el-container>
        </el-container> 
    </div>
</template>

<script setup>
    import Sidebar from './Sidebar.vue'
    import Navbar from './Navbar.vue'
</script>

<style lang="scss" scoped>
.backen-layout{
//占据屏幕的100%高度
    height: 100vh;
    //设置header高度为74px  
    el-header {
        height: 74px !important;
    }
    //继承父级的高度100%
    .main-container {
        height: 100%;
        .content-container {
            padding: 20px;
            background-color: #fff;
            min-height: calc(100vh - 74px);
        }
    }
}
</style>
