import React from 'react';

export enum UserRole {
  PRODUCER = '生产者',
  DISTRIBUTOR = '分销商',
  RETAILER = '零售商'
}

export enum ProductStage {
  PRODUCTION = '生产入库',
  DISTRIBUTION = '物流分销',
  RETAIL = '终端销售',
  CONSUMED = '已售出'
}

export interface HistoryEvent {
  id: string;
  stage: ProductStage;
  timestamp: string;
  location: string;
  operator: string;
  hash: string; // Simulate blockchain hash
  details: string;
  temperature?: string; // Optional sensor data
}

export interface Product {
  id: string;
  name: string;
  batchNumber: string;
  origin: string;
  currentStage: ProductStage;
  history: HistoryEvent[];
  imageUrl: string;
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  avatar: string;
  walletAddress: string;
}

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  allowedRoles: UserRole[];
}