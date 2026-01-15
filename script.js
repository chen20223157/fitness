// 全局数据存储
let userData = {
    name: '',
    gender: 'male',
    age: 25,
    height: 170,
    weight: 70,
    targetWeight: 65,
    fitnessGoal: 'lose',
    activityLevel: 'moderate',
    tdee: 0,
    bmi: 0
};

let progressData = {
    weightHistory: [],
    workoutChecklist: [],
    weeklyWorkouts: 0,
    totalCaloriesBurned: 0
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    initNavigation();
    loadUserData();
    initDaySelector();
    initWorkoutDaySelector();
    loadProgressData();
});

// 导航功能
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetSection = this.getAttribute('data-section');
            
            // 移除所有active类
            navLinks.forEach(l => l.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            
            // 添加active类
            this.classList.add('active');
            document.getElementById(targetSection).classList.add('active');
        });
    });
}

// 保存用户资料
function saveProfile() {
    // 获取表单数据
    userData.name = document.getElementById('userName').value || '健身爱好者';
    userData.gender = document.getElementById('gender').value;
    userData.age = parseInt(document.getElementById('age').value) || 25;
    userData.height = parseInt(document.getElementById('height').value) || 170;
    userData.weight = parseFloat(document.getElementById('weight').value) || 70;
    userData.targetWeight = parseFloat(document.getElementById('targetWeight').value) || 65;
    userData.fitnessGoal = document.getElementById('fitnessGoal').value;
    userData.activityLevel = document.getElementById('activityLevel').value;
    
    // 验证数据
    if (!userData.age || !userData.height || !userData.weight) {
        alert('请填写完整的基本信息！');
        return;
    }
    
    // 计算BMI和TDEE
    calculateStats();
    
    // 显示结果
    displayStats();
    
    // 保存到localStorage
    localStorage.setItem('userData', JSON.stringify(userData));
    
    // 生成饮食和训练计划
    generateNutritionPlan();
    generateWorkoutPlan();
    
    alert('资料保存成功！已为您生成专属计划。');
}

// 计算身体数据
function calculateStats() {
    // 计算BMI
    const heightInMeters = userData.height / 100;
    userData.bmi = (userData.weight / (heightInMeters * heightInMeters)).toFixed(1);
    
    // 计算基础代谢率(BMR)
    let bmr;
    if (userData.gender === 'male') {
        bmr = 10 * userData.weight + 6.25 * userData.height - 5 * userData.age + 5;
    } else {
        bmr = 10 * userData.weight + 6.25 * userData.height - 5 * userData.age - 161;
    }
    
    // 根据活动水平计算TDEE
    const activityMultipliers = {
        'sedentary': 1.2,
        'light': 1.375,
        'moderate': 1.55,
        'active': 1.725,
        'very-active': 1.9
    };
    
    userData.tdee = Math.round(bmr * activityMultipliers[userData.activityLevel]);
    
    // 根据健身目标调整热量
    if (userData.fitnessGoal === 'lose') {
        userData.tdee -= 500; // 减脂：减少500卡
    } else if (userData.fitnessGoal === 'gain') {
        userData.tdee += 300; // 增肌：增加300卡
    }
}

// 显示统计数据
function displayStats() {
    const bmiResult = document.getElementById('bmiResult');
    bmiResult.style.display = 'block';
    
    document.getElementById('bmiValue').textContent = userData.bmi;
    
    // BMI状态判断
    let bmiStatus = '';
    const bmi = parseFloat(userData.bmi);
    if (bmi < 18.5) bmiStatus = '偏瘦';
    else if (bmi < 24) bmiStatus = '正常';
    else if (bmi < 28) bmiStatus = '偏胖';
    else bmiStatus = '肥胖';
    
    document.getElementById('bmiStatus').textContent = bmiStatus;
    document.getElementById('calorieValue').textContent = userData.tdee;
    
    // 计算营养素
    let proteinGrams, carbsGrams, fatGrams;
    
    if (userData.fitnessGoal === 'gain') {
        proteinGrams = Math.round(userData.weight * 2.2); // 增肌：2.2g/kg
        fatGrams = Math.round(userData.weight * 1.0);
        carbsGrams = Math.round((userData.tdee - proteinGrams * 4 - fatGrams * 9) / 4);
    } else if (userData.fitnessGoal === 'lose') {
        proteinGrams = Math.round(userData.weight * 2.0); // 减脂：2.0g/kg
        fatGrams = Math.round(userData.weight * 0.8);
        carbsGrams = Math.round((userData.tdee - proteinGrams * 4 - fatGrams * 9) / 4);
    } else {
        proteinGrams = Math.round(userData.weight * 1.6);
        fatGrams = Math.round(userData.weight * 1.0);
        carbsGrams = Math.round((userData.tdee - proteinGrams * 4 - fatGrams * 9) / 4);
    }
    
    document.getElementById('proteinValue').textContent = proteinGrams;
    document.getElementById('carbValue').textContent = carbsGrams;
}

// 生成营养计划
function generateNutritionPlan() {
    const mealPlans = getNutritionData();
    displayMealPlan(mealPlans[0]); // 显示第一天的计划
}

// 获取营养数据
function getNutritionData() {
    const goal = userData.fitnessGoal;
    
    // 根据目标选择不同的饮食方案
    const loseFatPlan = [
        // 第1天
        {
            breakfast: [
                { name: '燕麦粥', amount: '80g干燕麦', protein: 12, carbs: 52, fat: 7, calories: 310 },
                { name: '鸡蛋白', amount: '4个', protein: 14, carbs: 1, fat: 0, calories: 68 },
                { name: '蓝莓', amount: '100g', protein: 1, carbs: 14, fat: 0, calories: 57 }
            ],
            snack1: [
                { name: '苹果', amount: '1个中等大小', protein: 0, carbs: 25, fat: 0, calories: 95 },
                { name: '杏仁', amount: '10粒', protein: 3, carbs: 3, fat: 7, calories: 85 }
            ],
            lunch: [
                { name: '糙米饭', amount: '100g', protein: 3, carbs: 35, fat: 1, calories: 165 },
                { name: '鸡胸肉', amount: '150g', protein: 46, carbs: 0, fat: 3, calories: 220 },
                { name: '西兰花', amount: '200g', protein: 6, carbs: 14, fat: 1, calories: 68 },
                { name: '番茄炒蛋', amount: '1份', protein: 8, carbs: 6, fat: 8, calories: 128 }
            ],
            snack2: [
                { name: '希腊酸奶', amount: '150g', protein: 15, carbs: 8, fat: 0, calories: 90 },
                { name: '香蕉', amount: '1根', protein: 1, carbs: 27, fat: 0, calories: 105 }
            ],
            dinner: [
                { name: '藜麦', amount: '80g', protein: 6, carbs: 28, fat: 3, calories: 160 },
                { name: '三文鱼', amount: '120g', protein: 30, carbs: 0, fat: 13, calories: 250 },
                { name: '芦笋', amount: '150g', protein: 4, carbs: 6, fat: 0, calories: 30 },
                { name: '生菜沙拉', amount: '100g', protein: 1, carbs: 3, fat: 0, calories: 15 }
            ],
            snack3: [
                { name: '酪蛋白粉', amount: '30g', protein: 24, carbs: 3, fat: 1, calories: 120 }
            ]
        },
        // 第2天
        {
            breakfast: [
                { name: '全麦面包', amount: '2片', protein: 8, carbs: 40, fat: 3, calories: 220 },
                { name: '鸡蛋', amount: '2个', protein: 12, carbs: 1, fat: 10, calories: 140 },
                { name: '牛油果', amount: '半个', protein: 2, carbs: 9, fat: 15, calories: 160 }
            ],
            snack1: [
                { name: '橙子', amount: '1个', protein: 1, carbs: 21, fat: 0, calories: 85 },
                { name: '核桃', amount: '5个', protein: 3, carbs: 2, fat: 10, calories: 110 }
            ],
            lunch: [
                { name: '红薯', amount: '200g', protein: 3, carbs: 40, fat: 0, calories: 172 },
                { name: '牛肉', amount: '120g', protein: 32, carbs: 0, fat: 8, calories: 200 },
                { name: '胡萝卜', amount: '150g', protein: 1, carbs: 15, fat: 0, calories: 61 },
                { name: '豆腐汤', amount: '1碗', protein: 10, carbs: 4, fat: 5, calories: 100 }
            ],
            snack2: [
                { name: '蛋白棒', amount: '1根', protein: 20, carbs: 15, fat: 5, calories: 190 }
            ],
            dinner: [
                { name: '玉米', amount: '1根', protein: 4, carbs: 25, fat: 2, calories: 132 },
                { name: '虾仁', amount: '150g', protein: 34, carbs: 0, fat: 2, calories: 150 },
                { name: '青菜', amount: '200g', protein: 3, carbs: 6, fat: 0, calories: 35 },
                { name: '蘑菇', amount: '100g', protein: 4, carbs: 5, fat: 0, calories: 38 }
            ],
            snack3: [
                { name: '脱脂牛奶', amount: '200ml', protein: 7, carbs: 10, fat: 0, calories: 68 }
            ]
        },
        // 第3-7天（简化版）
        {
            breakfast: [
                { name: '紫薯', amount: '150g', protein: 2, carbs: 35, fat: 0, calories: 148 },
                { name: '鸡蛋', amount: '3个', protein: 18, carbs: 2, fat: 15, calories: 210 },
                { name: '猕猴桃', amount: '2个', protein: 2, carbs: 20, fat: 1, calories: 92 }
            ],
            snack1: [
                { name: '梨', amount: '1个', protein: 1, carbs: 26, fat: 0, calories: 100 },
                { name: '腰果', amount: '10粒', protein: 3, carbs: 5, fat: 8, calories: 100 }
            ],
            lunch: [
                { name: '意面', amount: '100g', protein: 6, carbs: 38, fat: 1, calories: 185 },
                { name: '鸡腿肉', amount: '150g', protein: 38, carbs: 0, fat: 8, calories: 230 },
                { name: '彩椒', amount: '150g', protein: 2, carbs: 9, fat: 0, calories: 40 },
                { name: '黄瓜沙拉', amount: '150g', protein: 1, carbs: 5, fat: 0, calories: 23 }
            ],
            snack2: [
                { name: '乳清蛋白', amount: '30g', protein: 24, carbs: 3, fat: 2, calories: 130 },
                { name: '葡萄', amount: '100g', protein: 1, carbs: 18, fat: 0, calories: 69 }
            ],
            dinner: [
                { name: '荞麦面', amount: '80g', protein: 5, carbs: 30, fat: 1, calories: 150 },
                { name: '鳕鱼', amount: '150g', protein: 28, carbs: 0, fat: 2, calories: 130 },
                { name: '秋葵', amount: '150g', protein: 3, carbs: 11, fat: 0, calories: 55 },
                { name: '海带汤', amount: '1碗', protein: 2, carbs: 8, fat: 0, calories: 40 }
            ],
            snack3: [
                { name: '低脂奶酪', amount: '50g', protein: 12, carbs: 2, fat: 3, calories: 85 }
            ]
        }
    ];
    
    const gainMusclePlan = [
        {
            breakfast: [
                { name: '燕麦粥', amount: '120g干燕麦', protein: 18, carbs: 78, fat: 10, calories: 465 },
                { name: '全蛋', amount: '3个', protein: 18, carbs: 2, fat: 15, calories: 210 },
                { name: '香蕉', amount: '2根', protein: 2, carbs: 54, fat: 1, calories: 210 },
                { name: '花生酱', amount: '20g', protein: 5, carbs: 6, fat: 13, calories: 160 }
            ],
            snack1: [
                { name: '全麦面包', amount: '2片', protein: 8, carbs: 40, fat: 3, calories: 220 },
                { name: '鸡胸肉', amount: '80g', protein: 25, carbs: 0, fat: 2, calories: 118 }
            ],
            lunch: [
                { name: '白米饭', amount: '200g', protein: 5, carbs: 56, fat: 1, calories: 260 },
                { name: '牛排', amount: '200g', protein: 52, carbs: 0, fat: 16, calories: 360 },
                { name: '西兰花', amount: '200g', protein: 6, carbs: 14, fat: 1, calories: 68 },
                { name: '土豆', amount: '150g', protein: 3, carbs: 26, fat: 0, calories: 116 }
            ],
            snack2: [
                { name: '增肌粉', amount: '60g', protein: 30, carbs: 50, fat: 3, calories: 350 },
                { name: '全脂牛奶', amount: '300ml', protein: 9, carbs: 15, fat: 9, calories: 180 }
            ],
            dinner: [
                { name: '意面', amount: '150g', protein: 9, carbs: 57, fat: 2, calories: 278 },
                { name: '三文鱼', amount: '180g', protein: 45, carbs: 0, fat: 20, calories: 375 },
                { name: '芦笋', amount: '200g', protein: 5, carbs: 8, fat: 0, calories: 40 },
                { name: '鸡蛋', amount: '2个', protein: 12, carbs: 1, fat: 10, calories: 140 }
            ],
            snack3: [
                { name: '酪蛋白粉', amount: '40g', protein: 32, carbs: 4, fat: 1, calories: 160 },
                { name: '杏仁', amount: '30g', protein: 6, carbs: 6, fat: 15, calories: 180 }
            ]
        }
    ];
    
    // 返回7天的计划（前3天详细，后4天重复）
    if (goal === 'gain') {
        return [
            gainMusclePlan[0],
            gainMusclePlan[0], // 重复使用
            gainMusclePlan[0],
            gainMusclePlan[0],
            gainMusclePlan[0],
            gainMusclePlan[0],
            gainMusclePlan[0]
        ];
    } else {
        return [
            loseFatPlan[0],
            loseFatPlan[1],
            loseFatPlan[2],
            loseFatPlan[0],
            loseFatPlan[1],
            loseFatPlan[2],
            loseFatPlan[0]
        ];
    }
}

// 显示餐食计划
function displayMealPlan(dayPlan) {
    displayMeal('breakfastContent', dayPlan.breakfast);
    displayMeal('snack1Content', dayPlan.snack1);
    displayMeal('lunchContent', dayPlan.lunch);
    displayMeal('snack2Content', dayPlan.snack2);
    displayMeal('dinnerContent', dayPlan.dinner);
    displayMeal('snack3Content', dayPlan.snack3);
    
    updateNutritionSummary(dayPlan);
}

// 显示单餐
function displayMeal(containerId, foods) {
    const container = document.getElementById(containerId);
    let totalCal = 0;
    
    let html = '';
    foods.forEach(food => {
        totalCal += food.calories;
        html += `
            <div class="food-item">
                <div class="food-info">
                    <div class="food-name">${food.name}</div>
                    <div class="food-details">${food.amount}</div>
                </div>
                <div class="food-nutrition">
                    <span class="nutrition-badge">蛋白 ${food.protein}g</span>
                    <span class="nutrition-badge">碳水 ${food.carbs}g</span>
                    <span class="nutrition-badge">脂肪 ${food.fat}g</span>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
    
    // 更新卡路里
    const mealType = containerId.replace('Content', '');
    const calElement = document.getElementById(mealType + '-cal');
    if (calElement) {
        calElement.textContent = totalCal;
    }
}

// 更新营养总结
function updateNutritionSummary(dayPlan) {
    let totalProtein = 0, totalCarbs = 0, totalFat = 0, totalCalories = 0;
    
    Object.values(dayPlan).forEach(meal => {
        meal.forEach(food => {
            totalProtein += food.protein;
            totalCarbs += food.carbs;
            totalFat += food.fat;
            totalCalories += food.calories;
        });
    });
    
    document.getElementById('totalProtein').textContent = totalProtein + 'g';
    document.getElementById('totalCarbs').textContent = totalCarbs + 'g';
    document.getElementById('totalFat').textContent = totalFat + 'g';
    document.getElementById('totalCalories').textContent = totalCalories + ' 千卡';
    
    // 更新进度条（假设目标值）
    const proteinGoal = userData.weight * 2 || 140;
    const carbsGoal = 250;
    const fatGoal = 70;
    const caloriesGoal = userData.tdee || 2000;
    
    document.getElementById('proteinBar').style.width = Math.min(100, (totalProtein / proteinGoal) * 100) + '%';
    document.getElementById('carbsBar').style.width = Math.min(100, (totalCarbs / carbsGoal) * 100) + '%';
    document.getElementById('fatBar').style.width = Math.min(100, (totalFat / fatGoal) * 100) + '%';
    document.getElementById('caloriesBar').style.width = Math.min(100, (totalCalories / caloriesGoal) * 100) + '%';
}

// 初始化日期选择器
function initDaySelector() {
    const dayBtns = document.querySelectorAll('.day-btn');
    const mealPlans = getNutritionData();
    
    dayBtns.forEach((btn, index) => {
        btn.addEventListener('click', function() {
            dayBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            displayMealPlan(mealPlans[index]);
        });
    });
}

// 生成训练计划
function generateWorkoutPlan() {
    const workoutPlans = getWorkoutData();
    displayWorkoutPlan(workoutPlans[0]); // 显示第一天的计划
}

// 获取训练数据
function getWorkoutData() {
    const goal = userData.fitnessGoal;
    
    // 减脂训练计划
    const loseFatWorkout = [
        // 周一：全身HIIT + 有氧
        {
            title: '全身HIIT + 有氧燃脂',
            sections: [
                {
                    name: '🔥 HIIT训练 (30分钟)',
                    exercises: [
                        { name: '开合跳', specs: '45秒 x 4组，组间休息15秒', tip: '保持核心收紧，节奏稳定' },
                        { name: '波比跳', specs: '30秒 x 4组，组间休息30秒', tip: '动作标准，宁慢勿快' },
                        { name: '登山跑', specs: '45秒 x 4组，组间休息15秒', tip: '臀部不要抬太高' },
                        { name: '深蹲跳', specs: '30秒 x 4组，组间休息30秒', tip: '落地轻柔，保护膝盖' },
                        { name: '平板支撑', specs: '60秒 x 3组，组间休息20秒', tip: '身体保持一条直线' }
                    ]
                },
                {
                    name: '🏃 有氧训练 (20分钟)',
                    exercises: [
                        { name: '快走/慢跑', specs: '中等强度，20分钟持续', tip: '心率保持在最大心率的65-75%' }
                    ]
                }
            ],
            tips: '训练前热身5-10分钟，训练后拉伸10分钟。保持水分充足。'
        },
        // 周二：上肢力量 + 核心
        {
            title: '上肢力量 + 核心强化',
            sections: [
                {
                    name: '💪 上肢训练 (35分钟)',
                    exercises: [
                        { name: '俯卧撑', specs: '12-15个 x 4组', tip: '标准俯卧撑，可以跪姿开始' },
                        { name: '哑铃推举', specs: '12个 x 4组', tip: '选择合适重量，注意肩部安全' },
                        { name: '哑铃飞鸟', specs: '15个 x 3组', tip: '肘关节微曲，感受胸肌发力' },
                        { name: '三头臂屈伸', specs: '12个 x 4组', tip: '可用椅子辅助' },
                        { name: '哑铃弯举', specs: '15个 x 3组', tip: '大臂固定，小臂发力' }
                    ]
                },
                {
                    name: '🎯 核心训练 (15分钟)',
                    exercises: [
                        { name: '卷腹', specs: '20个 x 4组', tip: '下背部贴地，用腹部发力' },
                        { name: '俄罗斯转体', specs: '30个(左右各15) x 3组', tip: '保持身体稳定' },
                        { name: '侧平板支撑', specs: '左右各30秒 x 3组', tip: '身体成一条直线' }
                    ]
                }
            ],
            tips: '力量训练注重动作质量，不要追求速度。感觉肌肉充血和泵感。'
        },
        // 周三：有氧日
        {
            title: '轻松有氧恢复日',
            sections: [
                {
                    name: '🚴 有氧运动 (40-50分钟)',
                    exercises: [
                        { name: '慢跑/快走', specs: '30-40分钟，低中强度', tip: '心率控制在60-70%最大心率' },
                        { name: '动态拉伸', specs: '10分钟全身拉伸', tip: '重点拉伸前两天训练的肌群' }
                    ]
                }
            ],
            tips: '今天是恢复日，不要进行高强度训练。保证充足睡眠和营养。'
        },
        // 周四：下肢力量
        {
            title: '下肢爆发力训练',
            sections: [
                {
                    name: '🦵 下肢训练 (40分钟)',
                    exercises: [
                        { name: '深蹲', specs: '15个 x 5组', tip: '膝盖不要超过脚尖，臀部后坐' },
                        { name: '箭步蹲', specs: '每腿12个 x 4组', tip: '保持身体直立，前膝呈90度' },
                        { name: '保加利亚分腿蹲', specs: '每腿10个 x 3组', tip: '后脚抬高，前腿发力' },
                        { name: '臀桥', specs: '20个 x 4组', tip: '顶峰收缩，挤压臀部' },
                        { name: '提踵', specs: '25个 x 4组', tip: '慢起慢落，充分伸展' }
                    ]
                },
                {
                    name: '🔥 收尾燃脂 (10分钟)',
                    exercises: [
                        { name: '跳绳', specs: '2分钟 x 3组，组间休息1分钟', tip: '前脚掌着地' }
                    ]
                }
            ],
            tips: '腿部训练强度大，训练后及时补充蛋白质和碳水化合物。'
        },
        // 周五：全身循环
        {
            title: '全身循环训练',
            sections: [
                {
                    name: '🔄 循环训练 (做3轮)',
                    exercises: [
                        { name: '深蹲', specs: '15个', tip: '标准姿势' },
                        { name: '俯卧撑', specs: '12个', tip: '可调整难度' },
                        { name: '箭步蹲', specs: '每腿10个', tip: '交替进行' },
                        { name: '平板支撑', specs: '45秒', tip: '保持稳定' },
                        { name: '开合跳', specs: '30秒', tip: '快速进行' },
                        { name: '仰卧起坐', specs: '15个', tip: '控制节奏' }
                    ]
                }
            ],
            tips: '每个动作之间休息10秒，每轮之间休息2分钟。根据体能调整轮数。'
        },
        // 周六：户外活动
        {
            title: '户外有氧 + 灵活性训练',
            sections: [
                {
                    name: '🌳 户外活动 (60分钟)',
                    exercises: [
                        { name: '跑步/骑车/游泳', specs: '选择一项，持续40-50分钟', tip: '享受运动过程，保持中等强度' },
                        { name: '瑜伽/拉伸', specs: '15-20分钟', tip: '全身放松，深呼吸' }
                    ]
                }
            ],
            tips: '周末可以选择自己喜欢的运动方式，保持运动的趣味性。'
        },
        // 周日：休息
        {
            rest: true,
            title: '完全休息日',
            description: '今天是完全休息日，让身体充分恢复。可以进行：',
            activities: [
                '轻松散步10-15分钟',
                '全身拉伸和泡沫轴放松',
                '充足睡眠（8小时以上）',
                '准备下周的健康餐食',
                '回顾本周训练和饮食情况'
            ]
        }
    ];
    
    // 增肌训练计划
    const gainMuscleWorkout = [
        // 周一：胸 + 三头
        {
            title: '胸部 + 三头肌训练',
            sections: [
                {
                    name: '💪 胸部训练',
                    exercises: [
                        { name: '杠铃卧推', specs: '8-10个 x 4组', tip: '大重量，慢速下放' },
                        { name: '上斜哑铃卧推', specs: '10-12个 x 4组', tip: '针对上胸，角度30-45度' },
                        { name: '哑铃飞鸟', specs: '12-15个 x 3组', tip: '充分拉伸，顶峰收缩' },
                        { name: '双杠臂屈伸', specs: '力竭 x 3组', tip: '身体前倾针对胸部' }
                    ]
                },
                {
                    name: '💪 三头肌训练',
                    exercises: [
                        { name: '窄距卧推', specs: '10个 x 4组', tip: '手距与肩同宽' },
                        { name: '绳索下压', specs: '12个 x 3组', tip: '肘关节固定' },
                        { name: '仰卧臂屈伸', specs: '12个 x 3组', tip: '只动小臂' }
                    ]
                }
            ],
            tips: '推的动作为主，组间休息60-90秒。训练后立即补充蛋白质。'
        },
        // 周二：背 + 二头
        {
            title: '背部 + 二头肌训练',
            sections: [
                {
                    name: '💪 背部训练',
                    exercises: [
                        { name: '引体向上/高位下拉', specs: '8-10个 x 4组', tip: '宽握，拉到胸部' },
                        { name: '杠铃划船', specs: '10个 x 4组', tip: '保持背部平直' },
                        { name: '单臂哑铃划船', specs: '12个 x 3组', tip: '每边独立训练' },
                        { name: '坐姿划船', specs: '12个 x 3组', tip: '肩胛骨后缩' }
                    ]
                },
                {
                    name: '💪 二头肌训练',
                    exercises: [
                        { name: '杠铃弯举', specs: '10个 x 4组', tip: '大臂固定不动' },
                        { name: '哑铃交替弯举', specs: '每臂12个 x 3组', tip: '顶峰收缩1秒' },
                        { name: '锤式弯举', specs: '12个 x 3组', tip: '针对肱肌和肱桡肌' }
                    ]
                }
            ],
            tips: '拉的动作，注意背部发力而非手臂。保持动作规范。'
        },
        // 周三：休息
        {
            rest: true,
            title: '休息恢复日',
            description: '上半身恢复日，可进行轻度活动：',
            activities: [
                '20分钟轻松有氧（散步/骑车）',
                '全身拉伸15分钟',
                '泡沫轴放松',
                '充足营养和睡眠',
                '补充水分和电解质'
            ]
        },
        // 周四：肩 + 腹
        {
            title: '肩部 + 核心训练',
            sections: [
                {
                    name: '💪 肩部训练',
                    exercises: [
                        { name: '杠铃推举', specs: '8-10个 x 4组', tip: '站姿或坐姿' },
                        { name: '哑铃侧平举', specs: '12个 x 4组', tip: '针对中束' },
                        { name: '哑铃前平举', specs: '12个 x 3组', tip: '针对前束' },
                        { name: '俯身侧平举', specs: '15个 x 3组', tip: '针对后束' },
                        { name: '哑铃耸肩', specs: '15个 x 4组', tip: '训练斜方肌' }
                    ]
                },
                {
                    name: '🎯 核心训练',
                    exercises: [
                        { name: '悬垂举腿', specs: '15个 x 4组', tip: '腿伸直效果更好' },
                        { name: '卷腹', specs: '20个 x 4组', tip: '上腹部' },
                        { name: '侧卷腹', specs: '每边15个 x 3组', tip: '腹外斜肌' }
                    ]
                }
            ],
            tips: '肩部训练注意控制重量，避免受伤。动作全程控制。'
        },
        // 周五：腿部
        {
            title: '腿部全面训练',
            sections: [
                {
                    name: '🦵 腿部训练',
                    exercises: [
                        { name: '杠铃深蹲', specs: '8-10个 x 5组', tip: '王牌动作，蹲到大腿平行地面' },
                        { name: '腿举', specs: '12个 x 4组', tip: '大重量刺激' },
                        { name: '腿弯举', specs: '12个 x 4组', tip: '股二头肌' },
                        { name: '腿屈伸', specs: '15个 x 4组', tip: '股四头肌' },
                        { name: '站姿提踵', specs: '20个 x 5组', tip: '小腿训练' }
                    ]
                }
            ],
            tips: '腿部是最大肌群，训练强度要高。训练后补充大量碳水和蛋白质。'
        },
        // 周六：手臂专项
        {
            title: '手臂专项训练',
            sections: [
                {
                    name: '💪 超级组训练',
                    exercises: [
                        { name: '杠铃弯举 + 窄距卧推', specs: '10+10个 x 4组', tip: '二头和三头超级组' },
                        { name: '哑铃弯举 + 绳索下压', specs: '12+12个 x 3组', tip: '不休息连续做' },
                        { name: '锤式弯举 + 过头臂屈伸', specs: '12+12个 x 3组', tip: '充分泵感' },
                        { name: '集中弯举 + 反握下压', specs: '15+15个 x 3组', tip: '孤立训练' }
                    ]
                }
            ],
            tips: '手臂训练追求泵感，组间休息短。注意拉伸避免过度紧张。'
        },
        // 周日：休息
        {
            rest: true,
            title: '完全休息日',
            description: '本周训练结束，充分休息：',
            activities: [
                '完全休息，不做任何训练',
                '全身拉伸和按摩',
                '回顾本周训练记录',
                '准备下周训练计划',
                '确保睡眠充足（9小时）'
            ]
        }
    ];
    
    if (goal === 'gain' || goal === 'strength') {
        return gainMuscleWorkout;
    } else {
        return loseFatWorkout;
    }
}

// 显示训练计划
function displayWorkoutPlan(dayPlan) {
    const container = document.getElementById('workoutPlan');
    
    if (dayPlan.rest) {
        container.innerHTML = `
            <div class="rest-day">
                <div style="font-size: 4rem; margin-bottom: 20px;">😌</div>
                <h3>${dayPlan.title}</h3>
                <p style="margin: 20px 0;">${dayPlan.description}</p>
                <div style="text-align: left; max-width: 500px; margin: 0 auto;">
                    ${dayPlan.activities.map(activity => `
                        <div style="padding: 10px 0; font-size: 1.05rem;">
                            ✓ ${activity}
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        return;
    }
    
    let html = `<h2 style="text-align: center; margin-bottom: 30px; color: var(--primary-color);">${dayPlan.title}</h2>`;
    
    dayPlan.sections.forEach((section, sectionIndex) => {
        html += `
            <div class="workout-section">
                <h3>${section.name}</h3>
                <div class="workout-list">
        `;
        
        section.exercises.forEach((exercise, index) => {
            html += `
                <div class="workout-item">
                    <div class="workout-number">${index + 1}</div>
                    <div class="workout-details">
                        <div class="workout-name">${exercise.name}</div>
                        <div class="workout-specs">
                            <strong>训练量：</strong>${exercise.specs}
                        </div>
                        <div class="workout-specs" style="color: var(--primary-color); margin-top: 5px;">
                            <strong>💡 提示：</strong>${exercise.tip}
                        </div>
                    </div>
                </div>
            `;
        });
        
        html += `
                </div>
            </div>
        `;
    });
    
    html += `
        <div class="workout-tip">
            <strong>⚠️ 重要提示：</strong> ${dayPlan.tips}
        </div>
    `;
    
    container.innerHTML = html;
}

// 初始化训练日选择器
function initWorkoutDaySelector() {
    const dayBtns = document.querySelectorAll('.workout-day-btn');
    const workoutPlans = getWorkoutData();
    
    dayBtns.forEach((btn, index) => {
        btn.addEventListener('click', function() {
            dayBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            displayWorkoutPlan(workoutPlans[index]);
        });
    });
}

// 记录体重
function recordWeight() {
    const weight = parseFloat(document.getElementById('todayWeight').value);
    
    if (!weight || weight < 30 || weight > 200) {
        alert('请输入有效的体重（30-200kg）');
        return;
    }
    
    const today = new Date().toLocaleDateString('zh-CN');
    progressData.weightHistory.unshift({ date: today, weight: weight });
    
    // 只保留最近30条记录
    if (progressData.weightHistory.length > 30) {
        progressData.weightHistory = progressData.weightHistory.slice(0, 30);
    }
    
    localStorage.setItem('progressData', JSON.stringify(progressData));
    displayWeightHistory();
    drawWeightChart();
    updateWeeklySummary();
    
    document.getElementById('todayWeight').value = '';
    alert('体重记录成功！');
}

// 显示体重历史
function displayWeightHistory() {
    const container = document.getElementById('weightHistory');
    
    if (progressData.weightHistory.length === 0) {
        container.innerHTML = '<p style="color: var(--gray); text-align: center; padding: 20px;">暂无记录</p>';
        return;
    }
    
    let html = '';
    progressData.weightHistory.forEach(record => {
        html += `
            <div class="history-item">
                <span class="history-date">${record.date}</span>
                <span class="history-value">${record.weight} kg</span>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// 绘制体重趋势图
function drawWeightChart() {
    const canvas = document.getElementById('chartCanvas');
    const ctx = canvas.getContext('2d');
    
    // 设置canvas尺寸
    canvas.width = canvas.offsetWidth;
    canvas.height = 300;
    
    if (progressData.weightHistory.length < 2) {
        ctx.fillStyle = '#64748b';
        ctx.font = '16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('记录更多数据后将显示趋势图', canvas.width / 2, canvas.height / 2);
        return;
    }
    
    // 获取最近10条记录
    const data = progressData.weightHistory.slice(0, 10).reverse();
    const weights = data.map(d => d.weight);
    const maxWeight = Math.max(...weights);
    const minWeight = Math.min(...weights);
    const range = maxWeight - minWeight || 1;
    
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 绘制网格
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
        const y = (canvas.height - 40) * i / 5 + 20;
        ctx.beginPath();
        ctx.moveTo(40, y);
        ctx.lineTo(canvas.width - 20, y);
        ctx.stroke();
    }
    
    // 绘制折线
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    
    const stepX = (canvas.width - 60) / (data.length - 1);
    
    data.forEach((record, index) => {
        const x = 40 + index * stepX;
        const y = canvas.height - 20 - ((record.weight - minWeight) / range) * (canvas.height - 60);
        
        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
        
        // 绘制数据点
        ctx.fillStyle = '#6366f1';
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
        
        // 显示体重值
        ctx.fillStyle = '#1e293b';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(record.weight + 'kg', x, y - 10);
    });
    
    ctx.stroke();
    
    // Y轴标签
    ctx.fillStyle = '#64748b';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
        const y = (canvas.height - 40) * i / 5 + 25;
        const value = (maxWeight - (range * i / 5)).toFixed(1);
        ctx.fillText(value, 35, y);
    }
}

// 更新本周总结
function updateWeeklySummary() {
    // 计算训练天数
    const workoutDays = progressData.workoutChecklist.filter(item => item.completed).length;
    document.getElementById('workoutDays').textContent = workoutDays + ' 天';
    
    // 计算总消耗（估算）
    const totalBurn = workoutDays * 400; // 假设每次训练消耗400卡
    document.getElementById('totalBurn').textContent = totalBurn + ' 千卡';
    
    // 计算体重变化
    if (progressData.weightHistory.length >= 2) {
        const latestWeight = progressData.weightHistory[0].weight;
        const oldestWeight = progressData.weightHistory[progressData.weightHistory.length - 1].weight;
        const change = (latestWeight - oldestWeight).toFixed(1);
        const changeText = change > 0 ? '+' + change : change;
        document.getElementById('weightChange').textContent = changeText + ' kg';
    } else {
        document.getElementById('weightChange').textContent = '0 kg';
    }
}

// 初始化训练打卡列表
function initWorkoutChecklist() {
    const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    const container = document.getElementById('workoutChecklist');
    
    let html = '';
    days.forEach((day, index) => {
        const item = progressData.workoutChecklist[index] || { day: day, completed: false };
        const completedClass = item.completed ? 'completed' : '';
        
        html += `
            <div class="checklist-item ${completedClass}" onclick="toggleWorkout(${index})">
                <div class="checkbox"></div>
                <span>${day} 训练</span>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// 切换训练完成状态
function toggleWorkout(index) {
    const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    
    if (!progressData.workoutChecklist[index]) {
        progressData.workoutChecklist[index] = { day: days[index], completed: false };
    }
    
    progressData.workoutChecklist[index].completed = !progressData.workoutChecklist[index].completed;
    
    localStorage.setItem('progressData', JSON.stringify(progressData));
    initWorkoutChecklist();
    updateWeeklySummary();
}

// 加载用户数据
function loadUserData() {
    const saved = localStorage.getItem('userData');
    if (saved) {
        userData = JSON.parse(saved);
        
        // 填充表单
        document.getElementById('userName').value = userData.name;
        document.getElementById('gender').value = userData.gender;
        document.getElementById('age').value = userData.age;
        document.getElementById('height').value = userData.height;
        document.getElementById('weight').value = userData.weight;
        document.getElementById('targetWeight').value = userData.targetWeight;
        document.getElementById('fitnessGoal').value = userData.fitnessGoal;
        document.getElementById('activityLevel').value = userData.activityLevel;
        
        // 显示统计数据
        if (userData.bmi > 0) {
            displayStats();
            generateNutritionPlan();
            generateWorkoutPlan();
        }
    }
}

// 加载进度数据
function loadProgressData() {
    const saved = localStorage.getItem('progressData');
    if (saved) {
        progressData = JSON.parse(saved);
    }
    
    displayWeightHistory();
    drawWeightChart();
    initWorkoutChecklist();
    updateWeeklySummary();
}

// 监听窗口大小变化，重绘图表
window.addEventListener('resize', function() {
    if (progressData.weightHistory.length >= 2) {
        drawWeightChart();
    }
});
