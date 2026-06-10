import { Product, ProductStage, User, UserRole, HistoryEvent } from '../types';

// 使用相对路径，以便Vite代理配置生效
const API_BASE_URL = '';

export interface ApiResponse<T> {
  resp_code: number;
  datas: T;
  resp_msg: string;
}

// Authentication API
export const login = async (username: string, password: string): Promise<{ token: string; user: User }> => {
  const url = `${API_BASE_URL}/user/login`;
  console.log(`[API] 发起登录请求: ${url}, username: ${username}`);
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        username,
        password,
      }),
    });
    
    console.log(`[API] 登录请求响应状态: ${response.status}`);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[API] 登录请求失败: ${response.status} - ${errorText}`);
      throw new Error(`登录失败 (${response.status}): ${errorText}`);
    }
    
    const result: ApiResponse<string> = await response.json();
    console.log(`[API] 登录请求响应数据:`, result);
    
    // 检查API响应格式是否符合预期
    if (result.resp_code === undefined || result.datas === undefined) {
      console.error(`[API] 登录响应格式错误: 缺少必要字段`, result);
      throw new Error('登录响应格式错误');
    }
    
    if (result.resp_code !== 0) {
      console.error(`[API] 登录业务逻辑失败: ${result.resp_msg || '未知错误'}`);
      throw new Error(result.resp_msg || '登录失败');
    }
    
    // Parse JWT to get user info
    const token = result.datas;
    const decoded = parseJwt(token);
    
    const user: User = {
      id: decoded.userId || 'unknown',
      name: decoded.username || username,
      role: UserRole.PRODUCER, // Default role, should be retrieved from backend
      avatar: 'https://picsum.photos/100/100',
      walletAddress: decoded.address || 'unknown',
    };
    
    console.log(`[API] 登录成功, 用户信息:`, user);
    return { token, user };
  } catch (error) {
    console.error(`[API] 登录请求异常:`, error);
    throw error instanceof Error ? error : new Error('登录请求异常');
  }
};

export const getUserInfo = async (token: string): Promise<User> => {
  const url = `${API_BASE_URL}/user/info`;
  console.log(`[API] 发起获取用户信息请求: ${url}`);
  
  try {
    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    
    console.log(`[API] 获取用户信息请求响应状态: ${response.status}`);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[API] 获取用户信息请求失败: ${response.status} - ${errorText}`);
      throw new Error(`获取用户信息失败 (${response.status}): ${errorText}`);
    }
    
    const result: ApiResponse<any> = await response.json();
    console.log(`[API] 获取用户信息请求响应数据:`, result);
    
    // 检查API响应格式是否符合预期
    if (result.resp_code === undefined || result.datas === undefined) {
      console.error(`[API] 获取用户信息响应格式错误: 缺少必要字段`, result);
      throw new Error('获取用户信息响应格式错误');
    }
    
    if (result.resp_code !== 0) {
      console.error(`[API] 获取用户信息业务逻辑失败: ${result.resp_msg || '未知错误'}`);
      throw new Error(result.resp_msg || '获取用户信息失败');
    }
    
    const userData = result.datas;
    const user: User = {
      id: userData.id || 'unknown',
      name: userData.username || 'unknown',
      role: UserRole.PRODUCER, // Default role, should be retrieved from backend
      avatar: 'https://picsum.photos/100/100',
      walletAddress: userData.address || 'unknown',
    };
    
    console.log(`[API] 获取用户信息成功:`, user);
    return user;
  } catch (error) {
    console.error(`[API] 获取用户信息请求异常:`, error);
    throw error instanceof Error ? error : new Error('获取用户信息请求异常');
  }
};

// Product API
export const getAllFoods = async (token: string): Promise<Product[]> => {
  const url = `${API_BASE_URL}/trace/getallfood`;
  console.log(`[API] 发起获取所有食品请求: ${url}`);
  
  try {
    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    
    console.log(`[API] 获取所有食品请求响应状态: ${response.status}`);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[API] 获取所有食品请求失败: ${response.status} - ${errorText}`);
      throw new Error(`获取所有食品失败 (${response.status}): ${errorText}`);
    }
    
    const result: ApiResponse<any[]> = await response.json();
    console.log(`[API] 获取所有食品请求响应数据:`, result);
    
    // 检查API响应格式是否符合预期
    if (result.resp_code === undefined || result.datas === undefined) {
      console.error(`[API] 获取所有食品响应格式错误: 缺少必要字段`, result);
      throw new Error('获取所有食品响应格式错误');
    }
    
    if (result.resp_code !== 0) {
      console.error(`[API] 获取所有食品业务逻辑失败: ${result.resp_msg || '未知错误'}`);
      throw new Error(result.resp_msg || '获取所有食品失败');
    }
    
    // Mock conversion from backend data to frontend Product format
    // This should be replaced with actual parsing based on backend response
    return [];
  } catch (error) {
    console.error(`[API] 获取所有食品请求异常:`, error);
    throw error instanceof Error ? error : new Error('获取所有食品请求异常');
  }
};

export const getFoods = async (token: string, page: number = 1, size: number = 10, keyword?: string): Promise<Product[]> => {
  // 使用window.location.origin作为基础URL，确保URL构造成功
  const url = new URL(`${API_BASE_URL}/trace/foods`, window.location.origin);
  url.searchParams.append('page', page.toString());
  url.searchParams.append('size', size.toString());
  if (keyword) {
    url.searchParams.append('keyword', keyword);
  }
  
  console.log(`[API] 发起获取食品列表请求: ${url.toString()}`);
  
  try {
    const response = await fetch(url.toString(), {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    
    console.log(`[API] 获取食品列表请求响应状态: ${response.status}`);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[API] 获取食品列表请求失败: ${response.status} - ${errorText}`);
      throw new Error(`获取食品列表失败 (${response.status}): ${errorText}`);
    }
    
    const result: ApiResponse<any> = await response.json();
    console.log(`[API] 获取食品列表请求响应数据:`, result);
    
    // 检查API响应格式是否符合预期
    if (result.resp_code === undefined || result.datas === undefined) {
      console.error(`[API] 获取食品列表响应格式错误: 缺少必要字段`, result);
      throw new Error('获取食品列表响应格式错误');
    }
    
    if (result.resp_code !== 0) {
      console.error(`[API] 获取食品列表业务逻辑失败: ${result.resp_msg || '未知错误'}`);
      throw new Error(result.resp_msg || '获取食品列表失败');
    }
    
    // Convert backend food data to frontend Product format
    const foods = result.datas.records || [];
    const products = foods.map((food: any) => {
      // 确保traceNumber是有效的数字
      const traceNumber = food.traceNumber || Math.floor(Math.random() * 10000);
      return {
        id: `prod_${traceNumber}`,
        name: food.foodName || '未知食品',
        batchNumber: food.batchNumber || '',
        origin: food.origin || '',
        currentStage: ProductStage.PRODUCTION, // Default stage, should be retrieved from backend
        imageUrl: 'https://picsum.photos/400/300?random=' + traceNumber,
        history: [], // History should be retrieved from getTraceInfo
      };
    });
    
    console.log(`[API] 获取食品列表成功, 共 ${products.length} 条数据`);
    return products;
  } catch (error) {
    console.error(`[API] 获取食品列表请求异常:`, error);
    throw error instanceof Error ? error : new Error('获取食品列表请求异常');
  }
}

export const getTraceInfo = async (token: string, traceNumber: number): Promise<HistoryEvent[]> => {
  const url = `${API_BASE_URL}/trace/getTraceInfo?traceNumber=${traceNumber}`;
  console.log(`[API] 发起获取溯源信息请求: ${url}`);
  
  try {
    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    
    console.log(`[API] 获取溯源信息请求响应状态: ${response.status}`);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[API] 获取溯源信息请求失败: ${response.status} - ${errorText}`);
      throw new Error(`获取溯源信息失败 (${response.status}): ${errorText}`);
    }
    
    const result: ApiResponse<HistoryEvent[]> = await response.json();
    console.log(`[API] 获取溯源信息请求响应数据:`, result);
    
    // 检查API响应格式是否符合预期
    if (result.resp_code === undefined || result.datas === undefined) {
      console.error(`[API] 获取溯源信息响应格式错误: 缺少必要字段`, result);
      throw new Error('获取溯源信息响应格式错误');
    }
    
    if (result.resp_code !== 0) {
      console.error(`[API] 获取溯源信息业务逻辑失败: ${result.resp_msg || '未知错误'}`);
      throw new Error(result.resp_msg || '获取溯源信息失败');
    }
    
    // Mock conversion from backend trace info to frontend HistoryEvent format
    console.log(`[API] 获取溯源信息成功`);
    return [];
  } catch (error) {
    console.error(`[API] 获取溯源信息请求异常:`, error);
    throw error instanceof Error ? error : new Error('获取溯源信息请求异常');
  }
}

export const newFood = async (token: string, request: any): Promise<string> => {
  const url = `${API_BASE_URL}/trace/newfood`;
  
  // 数据验证和转换
  if (!request.name || request.name.trim() === '') {
    throw new Error('产品名称不能为空');
  }
  
  // 确保quality是数字类型
  if (request.quality === undefined) {
    request.quality = 1; // 默认质量等级
  } else if (typeof request.quality !== 'number') {
    request.quality = parseInt(request.quality, 10);
    console.log(`[API] 转换quality为数字类型: ${request.quality}`);
  }
  
  console.log(`[API] 发起新增食品请求: ${url}`);
  console.log(`[API] 请求参数:`, request);
  console.log(`[API] 请求参数类型 - quality: ${typeof request.quality}`);
  
  try {
    const requestPayload = JSON.stringify(request);
    console.log(`[API] 请求payload: ${requestPayload}`);
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: requestPayload,
    });
    
    console.log(`[API] 新增食品请求响应状态: ${response.status}`);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[API] 新增食品请求失败: ${response.status} - ${errorText}`);
      throw new Error(`新增食品失败 (${response.status}): ${errorText}`);
    }
    
    const result: ApiResponse<string> = await response.json();
    console.log(`[API] 新增食品请求响应数据:`, result);
    
    // 检查API响应格式是否符合预期
    if (result.resp_code === undefined || result.datas === undefined) {
      console.error(`[API] 新增食品响应格式错误: 缺少必要字段`, result);
      throw new Error('新增食品响应格式错误');
    }
    
    if (result.resp_code !== 0) {
      console.error(`[API] 新增食品业务逻辑失败: ${result.resp_msg || '未知错误'}`);
      throw new Error(result.resp_msg || '新增食品失败');
    }
    
    console.log(`[API] 新增食品成功, 结果: ${result.datas}`);
    return result.datas;
  } catch (error) {
    console.error(`[API] 新增食品请求异常:`, error);
    throw error instanceof Error ? error : new Error('新增食品请求异常');
  }
}

export const addTraceByDistributor = async (token: string, traceNumber: number, quality: number): Promise<string> => {
  const url = `${API_BASE_URL}/trace/addTraceInfoByDistributor`;
  
  // 数据验证和转换
  if (traceNumber === undefined || traceNumber === null) {
    throw new Error('溯源码不能为空');
  }
  if (quality === undefined || quality === null) {
    throw new Error('质量等级不能为空');
  }
  
  // 确保traceNumber和quality是数字类型
  const parsedTraceNumber = typeof traceNumber === 'number' ? traceNumber : parseInt(traceNumber as any, 10);
  const parsedQuality = typeof quality === 'number' ? quality : parseInt(quality as any, 10);
  
  // 检查是否为有效数字
  if (isNaN(parsedTraceNumber)) {
    throw new Error('溯源码必须是有效的数字');
  }
  if (isNaN(parsedQuality)) {
    throw new Error('质量等级必须是有效的数字');
  }
  
  // 转换为整数
  const finalTraceNumber = Math.floor(parsedTraceNumber);
  const finalQuality = Math.floor(parsedQuality);
  
  const requestData = { 
    traceNumber: finalTraceNumber, 
    quality: finalQuality 
  };
  console.log(`[API] 发起分销商添加溯源信息请求: ${url}`);
  console.log(`[API] 请求参数:`, requestData);
  console.log(`[API] 请求参数类型 - traceNumber: ${typeof finalTraceNumber}, quality: ${typeof finalQuality}`);
  
  try {
    const requestPayload = JSON.stringify(requestData);
    console.log(`[API] 请求payload: ${requestPayload}`);
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: requestPayload,
    });
    
    console.log(`[API] 分销商添加溯源信息请求响应状态: ${response.status}`);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[API] 分销商添加溯源信息请求失败: ${response.status} - ${errorText}`);
      throw new Error(`分销商添加溯源信息失败 (${response.status}): ${errorText}`);
    }
    
    const result: ApiResponse<string> = await response.json();
    console.log(`[API] 分销商添加溯源信息请求响应数据:`, result);
    
    // 检查API响应格式是否符合预期
    if (result.resp_code === undefined || result.datas === undefined) {
      console.error(`[API] 分销商添加溯源信息响应格式错误: 缺少必要字段`, result);
      throw new Error('分销商添加溯源信息响应格式错误');
    }
    
    if (result.resp_code !== 0) {
      console.error(`[API] 分销商添加溯源信息业务逻辑失败: ${result.resp_msg || '未知错误'}`);
      throw new Error(result.resp_msg || '分销商添加溯源信息失败');
    }
    
    console.log(`[API] 分销商添加溯源信息成功, 结果: ${result.datas}`);
    return result.datas;
  } catch (error) {
    console.error(`[API] 分销商添加溯源信息请求异常:`, error);
    throw error instanceof Error ? error : new Error('分销商添加溯源信息请求异常');
  }
}

export const addTraceByRetailer = async (token: string, traceNumber: number, quality: number): Promise<string> => {
  const url = `${API_BASE_URL}/trace/addTraceInfoByRetailer`;
  
  // 数据验证和转换
  if (traceNumber === undefined || traceNumber === null) {
    throw new Error('溯源码不能为空');
  }
  if (quality === undefined || quality === null) {
    throw new Error('质量等级不能为空');
  }
  
  // 确保traceNumber和quality是数字类型
  const parsedTraceNumber = typeof traceNumber === 'number' ? traceNumber : parseInt(traceNumber as any, 10);
  const parsedQuality = typeof quality === 'number' ? quality : parseInt(quality as any, 10);
  
  // 检查是否为有效数字
  if (isNaN(parsedTraceNumber)) {
    throw new Error('溯源码必须是有效的数字');
  }
  if (isNaN(parsedQuality)) {
    throw new Error('质量等级必须是有效的数字');
  }
  
  // 转换为整数
  const finalTraceNumber = Math.floor(parsedTraceNumber);
  const finalQuality = Math.floor(parsedQuality);
  
  const requestData = { 
    traceNumber: finalTraceNumber, 
    quality: finalQuality 
  };
  console.log(`[API] 发起零售商添加溯源信息请求: ${url}`);
  console.log(`[API] 请求参数:`, requestData);
  console.log(`[API] 请求参数类型 - traceNumber: ${typeof finalTraceNumber}, quality: ${typeof finalQuality}`);
  
  try {
    const requestPayload = JSON.stringify(requestData);
    console.log(`[API] 请求payload: ${requestPayload}`);
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: requestPayload,
    });
    
    console.log(`[API] 零售商添加溯源信息请求响应状态: ${response.status}`);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[API] 零售商添加溯源信息请求失败: ${response.status} - ${errorText}`);
      throw new Error(`零售商添加溯源信息失败 (${response.status}): ${errorText}`);
    }
    
    const result: ApiResponse<string> = await response.json();
    console.log(`[API] 零售商添加溯源信息请求响应数据:`, result);
    
    // 检查API响应格式是否符合预期
    if (result.resp_code === undefined || result.datas === undefined) {
      console.error(`[API] 零售商添加溯源信息响应格式错误: 缺少必要字段`, result);
      throw new Error('零售商添加溯源信息响应格式错误');
    }
    
    if (result.resp_code !== 0) {
      console.error(`[API] 零售商添加溯源信息业务逻辑失败: ${result.resp_msg || '未知错误'}`);
      throw new Error(result.resp_msg || '零售商添加溯源信息失败');
    }
    
    console.log(`[API] 零售商添加溯源信息成功, 结果: ${result.datas}`);
    return result.datas;
  } catch (error) {
    console.error(`[API] 零售商添加溯源信息请求异常:`, error);
    throw error instanceof Error ? error : new Error('零售商添加溯源信息请求异常');
  }
}

// Helper function to parse JWT
export const parseJwt = (token: string): any => {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch (e) {
    return {};
  }
};
