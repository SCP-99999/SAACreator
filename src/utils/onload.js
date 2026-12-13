import { GetData, SetData } from "./utilities.js";
import { useAutosaveDB } from "@/composables/useAutosaveDB.js";

const { getAutoSave, setAutoSave } = useAutosaveDB();

export function saveData() {
  setAutoSave(GetData());
}

export async function initApp() {
  // ✅ 移除了针对 .text 的 Edittext 点击监听，现在全部交由侧边栏接管
  
  const savedData = await getAutoSave();
  if (savedData) {
    SetData(savedData.data);
  }

  if (localStorage.getItem("data") != null) {
    SetData(JSON.parse(localStorage.getItem("data")));
    localStorage.removeItem("data");
  }
}