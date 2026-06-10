// 全局状态管理
const globalState = {
  token: localStorage.getItem('token') || '',
  user: null,
  currentPage: 'home',
  currentFoodId: null
};

// 食品列表组件
const FoodList = {
  template: `
    <div class="card">
      <div class="card-header">
        <h4>食品列表</h4>
      </div>
      <div class="card-body">
        <div v-if="loading" class="loading">
          加载中...
        </div>
        <div v-else-if="error" class="message error">
          {{ error }}
          <button class="primary" @click="fetchFoods" style="margin-top: 10px;">重试</button>
        </div>
        <table v-else>
          <thead>
            <tr>
              <th>序号</th>
              <th>溯源编号</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(food, index) in foods" :key="index">
              <td>{{ index + 1 }}</td>
              <td>{{ food.traceNumber || food }}</td>
              <td>
                <button 
                  class="info" 
                  @click="viewDetails(food.traceNumber || food)"
                >
                  查看详情
                </button>
              </td>
            </tr>
            <tr v-if="!foods.length">
              <td colspan="3" class="text-center">暂无食品数据</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  data() {
    return {
      foods: [],
      loading: false,
      error: null
    };
  },
  methods: {
    async fetchFoods() {
      this.loading = true;
      this.error = null;
      try {
        const response = await fetch('/trace/getallfood');
        const result = await response.json();
        
        if (result.resp_code === 0) {
          try {
            this.foods = JSON.parse(result.datas);
          } catch (e) {
            console.error('解析食品列表失败:', e, '原始数据:', result.datas);
            this.foods = [];
            this.error = '数据解析失败';
          }
        } else {
          this.error = result.resp_msg || '获取食品列表失败';
        }
      } catch (error) {
        this.error = '获取食品列表失败：' + error.message;
        console.error('获取食品列表错误:', error);
      } finally {
        this.loading = false;
      }
    },
    viewDetails(traceNumber) {
      globalState.currentFoodId = traceNumber;
      globalState.currentPage = 'traceInfo';
    }
  },
  async mounted() {
    await this.fetchFoods();
  }
};

// 登录组件
const Login = {
  template: `
    <div class="card">
      <div class="card-header">
        <h4>用户登录</h4>
      </div>
      <div class="card-body">
        <form @submit.prevent="login">
          <div class="form-group">
            <label for="username">用户名</label>
            <input 
              type="text" 
              id="username" 
              v-model="username" 
              required
            >
          </div>
          <div class="form-group">
            <label for="password">密码</label>
            <input 
              type="password" 
              id="password" 
              v-model="password" 
              required
            >
          </div>
          <button type="submit" class="primary">登录</button>
        </form>
      </div>
    </div>
  `,
  data() {
    return {
      username: '',
      password: ''
    };
  },
  methods: {
    async login() {
      try {
        const response = await fetch('/user/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: `username=${this.username}&password=${this.password}`
        });
        
        const result = await response.json();
        
        if (result.resp_code === 0) {
          globalState.token = result.datas;
          localStorage.setItem('token', result.datas);
          globalState.currentPage = 'home';
        } else {
          alert(result.resp_msg);
        }
      } catch (error) {
        alert('登录失败：' + error.message);
      }
    }
  }
};

// 溯源详情组件
const TraceInfo = {
  template: `
    <div class="card">
      <div class="card-header">
        <h4>食品溯源详情</h4>
      </div>
      <div class="card-body">
        <div v-if="loading" class="loading">
          加载中...
        </div>
        
        <div v-else-if="traceInfo">
          <h5>溯源编号: {{ traceNumber }}</h5>
          
          <pre>
{{ formattedTraceInfo }}
          </pre>
          
          <h5>添加溯源信息</h5>
          <form @submit.prevent="addTraceInfo">
            <div class="form-group">
              <label for="quality">质量描述</label>
              <input 
                type="text" 
                id="quality" 
                v-model="quality" 
                required
              >
            </div>
            <div class="form-group">
              <label for="role">角色</label>
              <select id="role" v-model="role" required>
                <option value="distributor">分销商</option>
                <option value="retailer">零售商</option>
              </select>
            </div>
            <button type="submit" class="primary">添加信息</button>
          </form>
        </div>
        
        <div v-else>
          <p>未找到溯源信息</p>
        </div>
      </div>
    </div>
  `,
  data() {
    return {
      traceNumber: globalState.currentFoodId,
      traceInfo: null,
      loading: true,
      quality: '',
      role: 'distributor'
    };
  },
  computed: {
    formattedTraceInfo() {
      if (typeof this.traceInfo === 'string') {
        try {
          return JSON.stringify(JSON.parse(this.traceInfo), null, 2);
        } catch (e) {
          return this.traceInfo;
        }
      }
      return JSON.stringify(this.traceInfo, null, 2);
    }
  },
  methods: {
    async fetchTraceInfo() {
      try {
        this.loading = true;
        const response = await fetch(`/trace/getTraceInfo?traceNumber=${this.traceNumber}`);
        const result = await response.json();
        
        if (result.resp_code === 0) {
          this.traceInfo = result.datas;
        } else {
          alert(result.resp_msg);
        }
      } catch (error) {
        alert('获取溯源信息失败：' + error.message);
      } finally {
        this.loading = false;
      }
    },
    
    async addTraceInfo() {
      try {
        const url = this.role === 'distributor' ? '/trace/addTraceInfoByDistributor' : '/trace/addTraceInfoByRetailer';
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(globalState.token && { 'Authorization': `Bearer ${globalState.token}` })
          },
          body: JSON.stringify({
            traceNumber: parseInt(this.traceNumber),
            quality: parseInt(this.quality)
          })
        });
        
        const result = await response.json();
        
        if (result.resp_code === 0) {
          alert('添加溯源信息成功');
          this.quality = '';
          await this.fetchTraceInfo();
        } else {
          alert(result.resp_msg);
        }
      } catch (error) {
        alert('添加溯源信息失败：' + error.message);
      }
    }
  },
  async mounted() {
    await this.fetchTraceInfo();
  }
};

// 添加食品组件
const AddFood = {
  template: `
    <div class="card">
      <div class="card-header">
        <h4>添加新食品</h4>
      </div>
      <div class="card-body">
        <form @submit.prevent="addFood">
          <div class="form-group">
            <label for="foodName">食品名称</label>
            <input 
              type="text" 
              id="foodName" 
              v-model="foodName" 
              required
            >
          </div>
          
          <div class="form-group">
            <label for="quality">质量描述</label>
            <input 
              type="text" 
              id="quality" 
              v-model="quality" 
              required
            >
          </div>
          
          <button type="submit" class="primary">添加食品</button>
        </form>
      </div>
    </div>
  `,
  data() {
    return {
      foodName: '',
      quality: ''
    };
  },
  methods: {
    async addFood() {
      try {
        const response = await fetch('/trace/newfood', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(globalState.token && { 'Authorization': `Bearer ${globalState.token}` })
          },
          body: JSON.stringify({
            foodName: this.foodName,
            quality: parseInt(this.quality)
          })
        });
        
        const result = await response.json();
        
        if (result.resp_code === 0) {
          alert('食品添加成功！溯源编号：' + result.datas);
          this.foodName = '';
          this.quality = '';
          globalState.currentPage = 'home';
        } else {
          alert(result.resp_msg);
        }
      } catch (error) {
        alert('添加食品失败：' + error.message);
      }
    }
  }
};

// 主应用组件
const App = {
  template: `
    <div>
      <div class="navbar">
        <div class="container">
          <h1>区块链食品溯源系统</h1>
          <div>
            <a href="#" @click.prevent="navigate('home')">食品列表</a>
            <a href="#" @click.prevent="navigate('add')" v-if="globalState.token">添加食品</a>
            <button 
              class="primary"
              @click="globalState.token ? logout() : navigate('login')"
            >
              {{ globalState.token ? '退出' : '登录' }}
            </button>
          </div>
        </div>
      </div>
      
      <div class="container">
        <!-- 根据当前页面显示不同组件 -->
        <food-list v-if="globalState.currentPage === 'home'" />
        <login v-else-if="globalState.currentPage === 'login'" />
        <trace-info v-else-if="globalState.currentPage === 'traceInfo'" />
        <add-food v-else-if="globalState.currentPage === 'add'" />
      </div>
    </div>
  `,
  data() {
    return {
      globalState
    };
  },
  components: {
    FoodList,
    Login,
    TraceInfo,
    AddFood
  },
  methods: {
    navigate(page) {
      globalState.currentPage = page;
    },
    logout() {
      globalState.token = '';
      globalState.user = null;
      localStorage.removeItem('token');
      globalState.currentPage = 'home';
    }
  }
};

// 创建应用实例
const app = Vue.createApp(App);

// 挂载应用
app.mount('#app');