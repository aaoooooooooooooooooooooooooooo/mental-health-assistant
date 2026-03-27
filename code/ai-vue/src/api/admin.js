import service from '@/utils/request'

export function login(data) {
    return service.post('/user/login', data)
}

export function categoryTree(data) {
    return service.get('/category/tree', { params: data })
}

export function articlePage(params) {
    return service.get('/knowledge/article/page', { params: params })
}

export function uploadFile(file, businessInfo) {
    const formDate = new FormData()
    formDate.append('file', file)
    formDate.append('businessType', businessInfo.businessId)
    formDate.append('businessField', 'cover')
    return service.post('/file/upload', formDate, {
        headers: {
            'content-type': 'multipart/form-data'
        }
    })
}

export function saveArticle(data) {
    return service.post('/knowledge/article', data)
}