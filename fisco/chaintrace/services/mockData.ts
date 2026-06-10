import { Product, ProductStage, User, UserRole, HistoryEvent } from '../types';

// Helper to generate a fake hex hash
export const generateHash = () => {
  return '0x' + Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join('');
};

export const MOCK_USER: User = {
  id: 'u_001',
  name: '张伟',
  role: UserRole.PRODUCER,
  avatar: 'https://picsum.photos/100/100',
  walletAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F'
};

export const INITIAL_PRODUCTS: Product[] = [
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
        hash: generateHash(),
        details: '采摘完成，质检合格，农药残留检测通过。',
        temperature: '15°C'
      },
      {
        id: 'evt_2',
        stage: ProductStage.DISTRIBUTION,
        timestamp: '2023-10-13 14:20:00',
        location: '青岛物流中心',
        operator: '顺丰冷链',
        hash: generateHash(),
        details: '装车发货，发往上海分销仓。',
        temperature: '4°C'
      },
      {
        id: 'evt_3',
        stage: ProductStage.RETAIL,
        timestamp: '2023-10-15 09:00:00',
        location: '上海盒马鲜生',
        operator: '门店接收',
        hash: generateHash(),
        details: '商品上架，冷柜保存。',
        temperature: '5°C'
      }
    ]
  },
  {
    id: 'prod_3321',
    name: '特级五常大米',
    batchNumber: 'RI-2023-888',
    origin: '哈尔滨五常市',
    currentStage: ProductStage.DISTRIBUTION,
    imageUrl: 'https://picsum.photos/400/300?random=2',
    history: [
      {
        id: 'evt_4',
        stage: ProductStage.PRODUCTION,
        timestamp: '2023-09-20 10:00:00',
        location: '五常核心产区',
        operator: '王厂长',
        hash: generateHash(),
        details: '收割脱壳完成，真空包装。'
      }
    ]
  }
];