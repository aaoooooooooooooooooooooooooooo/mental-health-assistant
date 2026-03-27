<template>
    <div class="auth-layout">
        <div class="left-section">
            <div class="content">
                <h2 class="title">心理健康AI助手</h2>
                <p class="subtitle">为您的心理健康提供专业的支持</p>
                <p class="description">登录或注册以开始使用</p>
                <div class="robot">
                <img class="logo-img" :src="logoUrl" alt="心理健康AI助手"/>
                </div>
            </div>
        </div>
        <div class="right-section">
            <div class="login-card">
                <router-view></router-view>
            </div>
        </div>
    </div>
</template>

<script setup>
import logoUrl from '../assets/logo.svg'
</script>

<style lang ="scss" scoped>
.auth-layout{
    display:flex;
    width:100%;
    height:100vh;
    background:#f8f9fa;
    
    .left-section{
        flex:1;
        display:flex;
        justify-content:center;
        align-items:center;
        background:linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        position:relative;
        overflow:hidden;
        
        &::after {
            content:'';
            position:absolute;
            right:-50px;
            top:50%;
            transform:translateY(-50%);
            width:100px;
            height:80%;
            background:rgba(255,255,255,0.1);
            border-radius:50px;
            backdrop-filter:blur(10px);
        }
        
        .content{
            display:flex;
            flex-direction:column;
            align-items:center;
            justify-content:center;
            color:white;
            text-align:center;
            padding:40px;
            z-index:2;
            
            .title{
                font-size:42px;
                font-weight:700;
                margin-bottom:16px;
                text-shadow:0 2px 4px rgba(0,0,0,0.1);
            }
            
            .subtitle{
                font-size:18px;
                margin-bottom:8px;
                opacity:0.9;
            }
            
            .description{
                font-size:16px;
                margin-bottom:40px;
                opacity:0.8;
            }
        }
    }
    
    .right-section{
        flex:1;
        display:flex;
        justify-content:center;
        align-items:center;
        padding:40px;
        
        .login-card{
            width:100%;
            max-width:480px;
            background:white;
            border-radius:20px;
            box-shadow:0 10px 40px rgba(0,0,0,0.08);
            overflow:hidden;
            transition:all 0.3s ease;
            
            &:hover{
                box-shadow:0 15px 50px rgba(0,0,0,0.12);
            }
        }
    }
    
    .logo-img{
        width:120px;
        height:auto;
        display:block;
        border:none;
        outline:none;
        max-width:100%;
        filter:drop-shadow(0 4px 8px rgba(0,0,0,0.2));
    }
}

@media (max-width:768px){
    .auth-layout{
        flex-direction:column;
        
        .left-section{
            flex:none;
            height:40vh;
            
            &::after{
                display:none;
            }
            
            .content{
                padding:20px;
                
                .title{
                    font-size:32px;
                }
                
                .subtitle{
                    font-size:16px;
                }
                
                .description{
                    font-size:14px;
                    margin-bottom:20px;
                }
            }
        }
        
        .right-section{
            flex:1;
            padding:20px;
            
            .login-card{
                max-width:none;
                border-radius:16px;
            }
        }
        
        .logo-img{
            width:80px;
        }
    }
}
</style>