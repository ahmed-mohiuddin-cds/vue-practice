<script setup lang="ts">
import { ref, reactive } from 'vue'
import { EpDeleteFilled } from 'vue-icons-plus/ep'
import { AiOutlineFileDone } from 'vue-icons-plus/ai'
import { BiLoader } from 'vue-icons-plus/bi'
import axios from 'axios'

const addToDoText = ref('')
const isSubmitting = ref(false)
async function onSubmit() {
  if (addToDoText.value.length === 0) {
    return
  }

  try {
    isSubmitting.value = true
    const resp = await axios.post('http://localhost:3000/submit_todo', {
      item: addToDoText.value,
    })
    if (resp.status !== 200) {
      throw Error(`Status: ${resp.status}`)
    }
    allToDos.push(resp.data)
  } catch (e) {
    console.log(e)
  } finally {
    isSubmitting.value = false
    addToDoText.value = ''
  }
}

const isLoading = ref(true)
const allToDos = reactive<
  {
    id: string
    item: string
    completed: boolean
  }[]
>([])
async function fetchToDos() {
  try {
    isLoading.value = true
    const resp = await axios.get('http://localhost:3000/todos')
    if (resp.status !== 200) {
      throw Error(`Status: ${resp.status}`)
    }
    allToDos.splice(0, allToDos.length, ...resp.data) // replace array contents
  } catch (e) {
    console.log(e)
  } finally {
    isLoading.value = false
  }
}

const isDeleting = ref('-1')
async function onDelete(id: string) {
  try {
    isDeleting.value = id
    const resp = await axios.delete(`http://localhost:3000/todos/${id}`)
    if (resp.status !== 204) {
      throw Error(`Status: ${resp.status}`)
    }
    await fetchToDos()
  } catch (e) {
    console.log(e)
  } finally {
    isDeleting.value = '-1'
  }
}

const isCompleting = ref('-1')
async function onComplete(id: string) {
  try {
    isCompleting.value = id
    const resp = await axios.patch(`http://localhost:3000/todos/${id}`)
    if (resp.status !== 200) {
      throw Error(`Status: ${resp.status}`)
    }
    await fetchToDos()
  } catch (e) {
    console.log(e)
  } finally {
    isCompleting.value = '-1'
  }
}

fetchToDos()
</script>

<template>
  <div
    v-if="isLoading"
    class="fixed inset-0 bg-black opacity-30 flex items-center justify-center z-1000"
  >
    <BiLoader class="animate-spin text-white text-5xl" />
  </div>

  <div class="w-full min-h-screen bg-slate-800 flex flex-col items-center pt-10">
    <div class="max-w-3xl w-full bg-white rounded-2xl p-6 flex flex-col gap-4 shadow-md">
      <h1 class="text-center text-2xl">My <b>ToDo</b> App in Vue</h1>
      <!-- Add Todo -->
      <div class="max-w-3xl">
        <form @submit.prevent="onSubmit" class="grid grid-cols-4 gap-2 bg-slate-200 p-1 rounded-md">
          <input
            type="text"
            class="border col-span-3 rounded-lg p-2"
            placeholder="Type out your ToDo"
            v-model="addToDoText"
          />
          <button v-if="!isSubmitting" type="submit" class="bg-green-700 p-2 rounded-lg">
            Add ToDo
          </button>
          <div v-if="isSubmitting" class="w-full h-full items-center">
            <BiLoader class="animate-spin w-full my-2 text-black" />
          </div>
        </form>
      </div>

      <!-- Current ToDos -->
      <div>
        <h2 class="my-2"><b>Current ToDos</b></h2>
        <div v-for="todo in allToDos" :key="todo.id" class="">
          <div
            v-if="!todo.completed"
            class="mb-2 grid grid-cols-10 w-full justify-between gap-2 bg-slate-200 p-1 rounded-md"
          >
            <p class="bg-slate-300 col-span-6 w-full p-2 rounded-lg wrap-break-word">
              {{ todo.item }}
            </p>

            <button
              class="rounded-lg col-span-2 bg-green-700 p-2"
              @click="
                () => {
                  onComplete(todo.id)
                }
              "
            >
              <AiOutlineFileDone v-if="!(isCompleting === todo.id)" class="w-full" />
              <BiLoader
                v-if="isCompleting === todo.id"
                class="animate-spin w-full my-2 text-black"
              />
            </button>

            <button
              class="rounded-lg col-span-2 bg-red-700 p-2"
              @click="
                () => {
                  onDelete(todo.id)
                }
              "
            >
              <EpDeleteFilled v-if="!(isDeleting === todo.id)" class="w-full" />
              <BiLoader v-if="isDeleting === todo.id" class="animate-spin w-full my-2 text-black" />
            </button>
          </div>
        </div>
      </div>

      <!-- Done ToDos -->
      <div>
        <h2 class="mb-2"><b>Done ToDos</b></h2>
        <div v-for="todo in allToDos" :key="todo.id" class="">
          <div
            v-if="todo.completed"
            class="mb-2 grid grid-cols-10 w-full justify-between gap-2 bg-slate-200 p-1 rounded-md"
          >
            <p class="bg-slate-300 col-span-8 w-full p-2 rounded-lg wrap-break-word">
              {{ todo.item }}
            </p>

            <button
              class="rounded-lg col-span-2 bg-red-700 p-2"
              @click="
                () => {
                  onDelete(todo.id)
                }
              "
            >
              <EpDeleteFilled v-if="!(isDeleting === todo.id)" class="w-full" />
              <BiLoader v-if="isDeleting === todo.id" class="animate-spin w-full my-2 text-black" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped></style>
