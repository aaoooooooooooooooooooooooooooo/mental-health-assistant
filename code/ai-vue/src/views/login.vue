<template>
    <div class="login-container">
        <div class="backhome">
            <el-icon>
                <Back/>
            </el-icon>
        </div>
        <div class="titletext">
            <h2>欢迎回来</h2>
            <p>登录您的心理健康助手账户</p>
        </div>
        <div class="form-container">
            <el-form
            ref="ruleFormRef"
            :model="formData"
            :rules="rules"
            label-position="top">
            <el-form-item label="用户名" prop="username">
                <el-input v-model="formData.username" size="large" placeholder="请输入用户名" :prefix-icon="User"></el-input>
            </el-form-item>
            <el-form-item label="密码" prop="password">
                <el-input v-model="formData.password" size="large" placeholder="请输入密码" type="password" show-password :prefix-icon="Lock"></el-input>
            </el-form-item>
            <div class="form-actions">
                <el-button class="action-btn login-btn" size="large" type="primary" @click="submitForm">登录</el-button>
                <el-button class="action-btn register-btn" size="large" @click="goToRegister">注册账号</el-button>
                <el-button class="action-btn dev-btn" size="large" type="info" @click="devLogin">开发模式登录</el-button>
            </div>
            </el-form>
        </div>
        <div class="footer">
            <p>© 2026 心理健康AI助手 | 专业的心理健康支持平台</p>
        </div>
    </div>
</template>

<script setup>
    import { ref, reactive } from 'vue'
    import { useRouter } from 'vue-router'
    import { Back, User, Lock } from '@element-plus/icons-vue'
    import { login } from '@/api/admin'
    import { ElMessage } from 'element-plus'
    
    const router = useRouter()
    const ruleFormRef = ref()

    const formData = reactive({
        username:'',
        password:''
    })
    const rules = reactive({
        username:
        {required:true, message:'请输入用户名', trigger:'blur'},
        password:
        {required:true, message:'请输入密码', trigger:'blur'}
    })
    
    const submitForm = async () => {
        if (!ruleFormRef.value) return
        await ruleFormRef.value.validate(async (valid, fields) => {
            if (valid) {
                try {
                    console.log('登录请求:', formData)
                    const response = await login(formData)
                    console.log('登录响应:', response)
                    if (response.code === 200) {
                        localStorage.setItem('token', response.data.token)
                        localStorage.setItem('userInfo', JSON.stringify(response.data.userInfo))
                        ElMessage.success('登录成功')
                        router.push('/back/dashboard')
                    } else {
                        ElMessage.error(response.msg || '登录失败')
                    }
                } catch (error) {
                    console.error('登录失败:', error)
                    ElMessage.error('登录失败，请重试')
                }
            }
        })
    }

    const devLogin = () => {
        // 开发模式：直接模拟登录成功
        const mockToken = 'dev_token_' + Date.now()
        const mockUserInfo = {
            id: 1,
            username: 'developer',
            nickname: '开发用户',
            role: 'admin'
        }
        localStorage.setItem('token', mockToken)
        localStorage.setItem('userInfo', JSON.stringify(mockUserInfo))
        ElMessage.success('开发模式登录成功')
        router.push('/back/dashboard')
    }

    const goToRegister = () => {
        router.push('/auth/register')
    }
</script>
<style scoped lang="scss">
.login-container{
    display:flex;
    flex-direction:column;
    align-items:center;
    justify-content:center;
    min-height:100%;
    padding:40px 30px;
    
    .backhome {
        align-self:flex-start;
        margin-bottom:32px;
        cursor:pointer;
        color:#666;
        transition:all 0.3s ease;
        
        &:hover {
            color:#667eea;
            transform:translateX(-2px);
        }
    }
    
    .titletext {
        text-align:center;
        margin-bottom:32px;
        
        h2 {
            font-size:28px;
            font-weight:600;
            color:#333;
            margin-bottom:8px;
            letter-spacing:-0.5px;
        }
        
        p {
            font-size:15px;
            color:#666;
            line-height:1.5;
        }
    }
    
    .form-container {
        width:100%;
        max-width:400px;
        
        .form-actions {
            display:flex;
            flex-direction:column;
            gap:16px;
            margin-top:28px;
            width:100%;
        }
        
        .action-btn {
            width:100% !important;
            height:48px !important;
            font-size:16px !important;
            font-weight:500 !important;
            border-radius:12px !important;
            transition:all 0.3s ease !important;
            display:flex !important;
            align-items:center !important;
            justify-content:center !important;
            padding:0 !important;
            margin:0 !important;
            box-sizing:border-box !important;
            
            &:hover {
                transform:translateY(-1px);
            }
            
            &:active {
                transform:translateY(0);
            }
        }
        
        .login-btn {
            background:linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
            border:none !important;
            box-shadow:0 4px 16px rgba(102, 126, 234, 0.3) !important;
            
            &:hover {
                background:linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%) !important;
                box-shadow:0 6px 20px rgba(102, 126, 234, 0.4) !important;
            }
        }
        
        .register-btn {
            background:#f8f9fa !important;
            color:#666 !important;
            border:1px solid #e9ecef !important;
            
            &:hover {
                background:#e9ecef !important;
                color:#333 !important;
                border-color:#dee2e6 !important;
            }
        }
        
        .dev-btn {
            background:#f0f9ff !important;
            color:#3b82f6 !important;
            border:1px solid #bfdbfe !important;
            
            &:hover {
                background:#e0f2fe !important;
                color:#2563eb !important;
                border-color:#93c5fd !important;
            }
        }
    }
    
    .footer {
        margin-top:40px;
        text-align:center;
        
        p {
            font-size:12px;
            color:#999;
            line-height:1.5;
        }
    }
}

.el-form-item__label {
    font-size:14px;
    font-weight:500;
    color:#333;
    margin-bottom:8px;
}

.el-input__wrapper {
    border-radius:12px;
    box-shadow:none;
    transition:all 0.3s ease;
    
    &:hover {
        box-shadow:0 2px 8px rgba(0,0,0,0.08);
    }
    
    &.is-focus {
        box-shadow:0 0 0 2px rgba(102, 126, 234, 0.15);
    }
}

.el-input__inner {
    height:46px;
    font-size:15px;
    padding:0 16px;
    border:none;
}

.el-input__prefix {
    color:#999;
    margin-right:8px;
}

:deep(.el-button) {
    width:100% !important;
    min-width:auto !important;
    margin:0 !important;
    padding:0 !important;
    box-sizing:border-box !important;
}

:deep(.el-button--large) {
    height:48px !important;
    font-size:16px !important;
}

:deep(.el-button__content) {
    width:100% !important;
    text-align:center !important;
}
</style>