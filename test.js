// ==========================================
// CHƯƠNG 7: PROJECT - A ROBOT (FULL CODE)
// ==========================================

// 1. DỮ LIỆU ĐƯỜNG ĐI DẠNG THÔ
const roads = [
  "Alice's House-Bob's House",   "Alice's House-Cabin",
  "Alice's House-Post Office",   "Bob's House-Town Hall",
  "Daria's House-Ernie's House", "Daria's House-Town Hall",
  "Ernie's House-Grete's House", "Grete's House-Farm",
  "Grete's House-Shop",          "Marketplace-Farm",
  "Marketplace-Post Office",     "Marketplace-Shop",
  "Marketplace-Town Hall",       "Shop-Town Hall"
];

// 2. XÂY DỰNG ĐỒ THỊ BẢN ĐỒ (GRAPH)
function buildGraph(edges) {
  let graph = Object.create(null); 
  function addEdge(from, to) {// Tạo một đối tượng rỗng hoàn toàn (không kế thừa prototype của JS) để lưu danh sách kề
    if (graph[from] == null) {// Nếu điểm xuất phát 'from' chưa từng có trong đồ thị
       graph[from] = [to];
    } else {
       graph[from].push(to);
    }
  }
  for (let [from, to] of edges.map(r => r.split("-"))) {// Duyệt qua từng chuỗi đường đi: map() tách "A-B" thành ["A", "B"], sau đó dùng destructuring lấy ra 'from' và 'to'
    addEdge(from, to);// Thêm đường đi chiều thuận: từ 'from' sang 'to'
    addEdge(to, from);// Thêm đường đi chiều ngược: từ 'to' về 'from' (vì con đường là 2 chiều)
  }
  return graph;// Trả về đối tượng đồ thị hoàn chỉnh sau khi xử lý xong tất cả con đường
}

const roadGraph = buildGraph(roads);// Gọi hàm buildGraph để tạo ra đồ thị roadGraph dùng xuyên suốt chương trình

// 3. CLASS QUẢN LÝ TRẠNG THÁI CỦA LÀNG (VILLAGE STATE)
class VillageState {// Khai báo lớp VillageState đại diện cho trạng thái hiện tại của toàn bộ làng
  constructor(place, parcels) {// Hàm khởi tạo nhận vào vị trí robot (place) và mảng danh sách bưu kiện (parcels)
    this.place = place;// Gán vị trí hiện tại của robot
    this.parcels = parcels;// Gán mảng các bưu kiện
  }

  move(destination) {
    if (!roadGraph[this.place].includes(destination)) {
      return this;
    } else {
      let parcels = this.parcels.map(p => {
        if (p.place != this.place) return p;
        return {place: destination, address: p.address};
      }).filter(p => p.place != p.address);
      return new VillageState(destination, parcels);
    }
  }
}

// 4. HÀM CHẠY MÔ PHỎNG (ENGINE)
function runRobot(state, robot, memory) {
  for (let turn = 0; ; turn++) {
    if (state.parcels.length == 0) {
      console.log(`Done in ${turn} steps`);
      break;
    }
    let action = robot(state, memory);
    state = state.move(action.direction);
    memory = action.memory;
    console.log(`Moved to ${action.direction}`);
  }
}

// 5. HÀM TẠO SỰ LỰA CHỌN NGẪU NHIÊN
function randomPick(array) {
  let choice = Math.floor(Math.random() * array.length);
  return array[choice];
}

// 6. THUẬT TOÁN 1: ROBOT NGẪU NHIÊN
function randomRobot(state) {
  return {direction: randomPick(roadGraph[state.place])};
}

// 7. KHỞI TẠO MÀN CHƠI NGẪU NHIÊN
VillageState.random = function(parcelCount = 5) {
  let parcels = [];
  for (let i = 0; i < parcelCount; i++) {
    let address = randomPick(Object.keys(roadGraph));
    let place;
    do {
      place = randomPick(Object.keys(roadGraph));
    } while (place == address);
    parcels.push({place, address});
  }
  return new VillageState("Post Office", parcels);
};

// 8. THUẬT TOÁN 2: ROBOT ĐI THEO LỘ TRÌNH CỐ ĐỊNH
const mailRoute = [
  "Alice's House", "Cabin", "Alice's House", "Bob's House",
  "Town Hall", "Daria's House", "Ernie's House",
  "Grete's House", "Farm", "Marketplace", "Shop",
  "Marketplace", "Town Hall", "Bob's House", "Post Office"
];

function routeRobot(state, memory) {
  if (memory.length == 0) {
    memory = mailRoute;
  }
  return {direction: memory[0], memory: memory.slice(1)};
}

// 9. THUẬT TOÁN TÌM ĐƯỜNG NGẮN NHẤT (BREADTH-FIRST SEARCH - BFS)
function findRoute(graph, from, to) {
  let work = [{at: from, route: []}];
  for (let i = 0; i < work.length; i++) {
    let {at, route} = work[i];
    for (let place of graph[at]) {
      if (place == to) return route.concat(place);
      if (!work.some(w => w.at == place)) {
        work.push({at: place, route: route.concat(place)});
      }
    }
  }
}

// 10. THUẬT TOÁN 3: ROBOT THÔNG MINH HƯỚNG MỤC TIÊU
function goalOrientedRobot({place, parcels}, route) {
  if (route.length == 0) {
    let parcel = parcels[0];
    if (parcel.place != place) {
      route = findRoute(roadGraph, place, parcel.place);
    } else {
      route = findRoute(roadGraph, place, parcel.address);
    }
  }
  return {direction: route[0], memory: route.slice(1)};
}

// ==========================================
// DEMO - KHỞI CHẠY LẦN LƯỢT CÁC ROBOT
// ==========================================

console.log("--- TEST 1: RANDOM ROBOT ---");
runRobot(VillageState.random(), randomRobot);

console.log("\n--- TEST 2: ROUTE ROBOT ---");
runRobot(VillageState.random(), routeRobot, []);

console.log("\n--- TEST 3: GOAL-ORIENTED ROBOT ---");
runRobot(VillageState.random(), goalOrientedRobot, []);
// ==========================================
// BÀI TẬP 1: MEASURING A ROBOT (ĐO LƯỜNG HIỆU SUẤT)
// ==========================================

// Hàm đếm số bước đi thay vì in log ra console
function countSteps(state, robot, memory) {
  for (let turn = 0;; turn++) {
    if (state.parcels.length == 0) return turn;
    let action = robot(state, memory);
    state = state.move(action.direction);
    memory = action.memory;
  }
}

// Hàm so sánh 2 robot trên cùng 100 bản đồ ngẫu nhiên
function compareRobots(robot1, memory1, robot2, memory2) {
  let totalSteps1 = 0;
  let totalSteps2 = 0;
  const numTasks = 100;

  for (let i = 0; i < numTasks; i++) {
    // TẠO CÙNG 1 TRẠNG THÁI LÀNG NGUYÊN BẢN CHO CẢ 2 ROBOT
    const state = VillageState.random();

    totalSteps1 += countSteps(state, robot1, memory1);
    totalSteps2 += countSteps(state, robot2, memory2);
  }

  console.log(`\n==========================================`);
  console.log(`📊 KẾT QUẢ SO SÁNH (TRÊN ${numTasks} THỬ NGHIỆM)`);
  console.log(`==========================================`);
  console.log(`Robot 1 (${robot1.name}): Trung bình ${(totalSteps1 / numTasks).toFixed(2)} bước/nhiệm vụ`);
  console.log(`Robot 2 (${robot2.name}): Trung bình ${(totalSteps2 / numTasks).toFixed(2)} bước/nhiệm vụ`);
}


// ==========================================
// BÀI TẬP 2: ROBOT EFFICIENCY (TỐI ƯU HÓA CHIẾN THUẬT)
// ==========================================

function lazyRobot({place, parcels}, route) {
  if (route.length == 0) {
    // 1. Tính toán tất cả tuyến đường tới các bưu kiện (nhặt hoặc giao)
    let routes = parcels.map(parcel => {
      if (parcel.place != place) {
        return {
          route: findRoute(roadGraph, place, parcel.place),
          pickUp: true
        };
      } else {
        return {
          route: findRoute(roadGraph, place, parcel.address),
          pickUp: false
        };
      }
    });

    // 2. Hàm chấm điểm ưu tiên cho mỗi tuyến đường
    function score({route, pickUp}) {
      // Tuyến đường ngắn hơn nhận điểm phạt ít hơn
      // Thưởng điểm 0.5 nếu là lượt đi nhặt đồ để khuyến khích gom nhiều bưu kiện
      return (pickUp ? 0.5 : 0) - route.length;
    }

    // 3. Lựa chọn tuyến đường tối ưu nhất dựa trên điểm số
    route = routes.reduce((a, b) => score(a) > score(b) ? a : b).route;
  }

  return {direction: route[0], memory: route.slice(1)};
}


// ==========================================
// CHẠY SO SÁNH CÁC THUẬT TOÁN
// ==========================================

// So sánh Robot hướng mục tiêu gốc (goalOrientedRobot) vs Robot tối ưu mới (lazyRobot)
compareRobots(goalOrientedRobot, [], lazyRobot, []);