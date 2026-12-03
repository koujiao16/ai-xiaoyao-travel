import assert from "node:assert/strict";
import { createItineraryTransfer, readItineraryTransfer } from "../src/lib/xingcheng/itinerary-transfer";

const projects = [
  { id: "pickup", name: "机场接机", kind: "服务", day: 1, price: 120 },
  { id: "custom-demo", name: "自定义项目", kind: "景点", day: 1, price: 90 },
  { id: "last", name: "最后一天", kind: "景点", day: 15, price: 60 },
  { id: "hidden", name: "已超出当前天数", kind: "景点", day: 16, price: 1 },
];
const raw = JSON.stringify(createItineraryTransfer("东北15日游报价", "东北", 15, projects, {
  1: { meals: ["早餐", "晚餐"], lodging: "长春" },
  15: { meals: [], lodging: "不住宿" },
}));
const draft = readItineraryTransfer(raw);
assert.equal(draft.name, "东北15日游");
assert.equal(draft.region, "东北");
assert.equal(draft.days.length, 15);
assert.deepEqual(draft.days[0].projects.map(item => item.id), ["pickup", "custom-demo"]);
assert.deepEqual(draft.days[0].meals, ["早餐", "晚餐"]);
assert.equal(draft.days[0].lodging, "长春");
assert.deepEqual(draft.days[1], { projects: [], meals: [], lodging: "" });
assert.equal(draft.days[14].projects[0].id, "last");
assert.equal(draft.days[14].lodging, "不住宿");
assert.doesNotMatch(raw, /price|hidden/);
assert.throws(() => readItineraryTransfer(null));
assert.throws(() => readItineraryTransfer(raw.replace("东北\"", "无效区域\"")));
console.log("报价转行程：顺序、自定义项目、15天、区域、用餐住宿和费用隔离均通过");
