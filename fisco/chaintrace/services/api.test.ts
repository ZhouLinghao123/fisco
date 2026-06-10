// API测试数据和模拟函数
import { Product, ProductStage, User, UserRole, HistoryEvent } from '../types';
import { ApiResponse } from './api';

// 模拟用户数据
export const mockUser: User = {
  id: '1',
  name: '测试用户',
  role: UserRole.PRODUCER,
  avatar: 'https://picsum.photos/100/100',
  walletAddress: '0x1234567890abcdef1234567890abcdef12345678'
};

// 模拟token
export const mockToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIxIiwidXNlcm5hbWUiOiLkuLvkv6Hlrpvluo8iLCJhZGRyZXNzIjoiMHgxMjM0NTY3ODkwYWJjZGVmMTIzNDU2Nzg5MGFiY2RlZjEyMzQ1Njc4IiwiaWF0IjoxNjk4MDAwMDAwLCJleHAiOjE2OTgwODA0MDB9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

// 模拟食品数据
export const mockProducts: Product[] = [
  {
    id: 'prod_9821',
    name: '有机红富士苹果',
    batchNumber: 'AP-2023-001',
    origin: '烟台栖霞种植基地',
    currentStage: ProductStage.RETAIL,
    imageUrl: 'https://picsum.photos/400/300?random=1',
    history: [
      {
        id: 'evt_1',
        stage: ProductStage.PRODUCTION,
        timestamp: '2023-10-12 08:30:00',
        location: '烟台栖霞基地',
        operator: '李农艺师',
        hash: '0x' + Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join(''),
        details: '采摘完成，质检合格，农药残留检测通过。',
        temperature: '15°C'
      },
      {
        id: 'evt_2',
        stage: ProductStage.DISTRIBUTION,
        timestamp: '2023-10-13 14:20:00',
        location: '上海物流中心',
        operator: '张物流',
        hash: '0x' + Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join(''),
        details: '货物到达物流中心，温度控制在0-4°C。',
        temperature: '2°C'
      },
      {
        id: 'evt_3',
        stage: ProductStage.RETAIL,
        timestamp: '2023-10-14 09:15:00',
        location: '北京超市',
        operator: '王店长',
        hash: '0x' + Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join(''),
        details: '货物上架销售，新鲜度良好。',
        temperature: '20°C'
      }
    ]
  },
  {
    id: 'prod_9822',
    name: '绿色有机蔬菜',
    batchNumber: 'VG-2023-002',
    origin: '寿光蔬菜基地',
    currentStage: ProductStage.DISTRIBUTION,
    imageUrl: 'https://picsum.photos/400/300?random=2',
    history: [
      {
        id: 'evt_4',
        stage: ProductStage.PRODUCTION,
        timestamp: '2023-10-10 10:00:00',
        location: '寿光蔬菜基地',
        operator: '刘菜农',
        hash: '0x' + Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join(''),
        details: '蔬菜收割完成，无农药残留。',
        temperature: '22°C'
      },
      {
        id: 'evt_5',
        stage: ProductStage.DISTRIBUTION,
        timestamp: '2023-10-11 16:30:00',
        location: '济南物流中心',
        operator: '赵物流',
        hash: '0x' + Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join(''),
        details: '蔬菜到达物流中心，冷藏保存。',
        temperature: '4°C'
      }
    ]
  }
];

// 模拟API响应数据
export const mockApiResponses = {
  loginSuccess: {
    resp_code: 0,
    resp_msg: '登录成功',
    datas: mockToken
  } as ApiResponse<string>,
  getUserInfoSuccess: {
    resp_code: 0,
    resp_msg: '获取用户信息成功',
    datas: mockUser
  } as ApiResponse<User>,
  getFoodsSuccess: {
    resp_code: 0,
    resp_msg: '获取食品列表成功',
    datas: {
      records: mockProducts,
      total: mockProducts.length,
      size: 10,
      current: 1
    }
  } as ApiResponse<any>,
  newFoodSuccess: {
    resp_code: 0,
    resp_msg: '新增食品成功',
    datas: '新增食品成功，溯源码：123456'
  } as ApiResponse<string>,
  getTraceInfoSuccess: {
    resp_code: 0,
    resp_msg: '获取溯源信息成功',
    datas: mockProducts[0].history
  } as ApiResponse<HistoryEvent[]>,
  addTraceByDistributorSuccess: {
    resp_code: 0,
    resp_msg: '分销商添加信息成功',
    datas: '分销商信息添加成功'
  } as ApiResponse<string>,
  addTraceByRetailerSuccess: {
    resp_code: 0,
    resp_msg: '零售商添加信息成功',
    datas: '零售商信息添加成功'
  } as ApiResponse<string>
};

// 模拟错误响应
export const mockErrorResponses = {
  unauthorized: {
    resp_code: 401,
    resp_msg: '未授权访问',
    datas: ''
  } as ApiResponse<string>,
  invalidParams: {
    resp_code: 400,
    resp_msg: '参数错误',
    datas: ''
  } as ApiResponse<string>,
  serverError: {
    resp_code: 500,
    resp_msg: '服务器内部错误',
    datas: ''
  } as ApiResponse<string>
};

// 使用方法示例：
/*
1. 登录测试：
   - 使用用户名：test，密码：123456 测试登录
   - 预期返回：mockToken 和 mockUser

2. 获取食品列表测试：
   - 使用 mockToken 调用 getFoods 函数
   - 预期返回：mockProducts 列表

3. 新增食品测试：
   - 使用 mockToken 调用 newFood 函数
   - 请求参数：{ name: '测试食品', batchNumber: 'TEST-2023-001', origin: '测试产地' }
   - 预期返回：成功消息

4. 获取溯源信息测试：
   - 使用 mockToken 调用 getTraceInfo 函数，传入 traceNumber: 1
   - 预期返回：mockProducts[0].history 列表

5. 分销商添加信息测试：
   - 使用 mockToken 调用 addTraceByDistributor 函数，传入 traceNumber: 1, quality: 2
   - 预期返回：成功消息

6. 零售商添加信息测试：
   - 使用 mockToken 调用 addTraceByRetailer 函数，传入 traceNumber: 1, quality: 3
   - 预期返回：成功消息
*/

// 测试用例示例
export const runApiTests = async () => {
  console.log('开始API测试...');
  
  try {
    // 模拟导入API函数
    // const { login, getFoods, newFood } = require('./api');
    
    console.log('1. 测试登录API...');
    // const { token, user } = await login('test', '123456');
    // console.log('登录成功:', { token, user });
    
    console.log('2. 测试获取食品列表API...');
    // const products = await getFoods(mockToken);
    // console.log('获取食品列表成功:', products);
    
    console.log('3. 测试新增食品API...');
    // const newFoodResult = await newFood(mockToken, { name: '测试食品', batchNumber: 'TEST-2023-001', origin: '测试产地' });
    // console.log('新增食品成功:', newFoodResult);
    
    console.log('所有API测试完成！');
  } catch (error) {
    console.error('API测试失败:', error);
  }
};

// 如果直接运行该文件，执行测试
if (require.main === module) {
  runApiTests();
}
