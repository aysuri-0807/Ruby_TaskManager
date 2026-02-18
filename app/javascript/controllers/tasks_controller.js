import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["list", "description", "dueDate", "error", "themeToggle"]

  connect() {
    const savedTheme = localStorage.getItem("tasks-theme")
    const theme = savedTheme || this.preferredTheme
    this.applyTheme(theme)
  }

  async create(event) {
    event.preventDefault()
    this.hideError()

    const description = this.descriptionTarget.value.trim()
    const dueDate = this.hasDueDateTarget ? this.dueDateTarget.value : ""
    if (!description) {
      this.showError("Task description is required.")
      return
    }

    const taskPayload = {
      description,
      completed: false
    }

    if (dueDate) {
      taskPayload.due_date = dueDate
    }

    try {
      const response = await fetch("/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "X-CSRF-Token": this.csrfToken
        },
        body: JSON.stringify({
          task: taskPayload
        })
      })

      if (!response.ok) {
        throw new Error("Could not create task.")
      }

      const task = await response.json()
      this.listTarget.insertAdjacentHTML("afterbegin", this.taskItemMarkup(task))
      this.descriptionTarget.value = ""
      if (this.hasDueDateTarget) {
        this.dueDateTarget.value = ""
      }
      this.descriptionTarget.focus()
    } catch (error) {
      this.showError(error.message)
    }
  }

  async destroy(event) {
    this.hideError()
    const button = event.currentTarget
    const taskId = button.dataset.taskId

    if (!taskId) {
      this.showError("Could not identify task to delete.")
      return
    }

    try {
      const response = await fetch(`/tasks/${taskId}`, {
        method: "DELETE",
        headers: {
          "Accept": "application/json",
          "X-CSRF-Token": this.csrfToken
        }
      })

      if (!response.ok) {
        throw new Error("Could not delete task.")
      }

      const listItem = this.listTarget.querySelector(`[data-task-id="${taskId}"]`)
      if (listItem) {
        listItem.remove()
      }
    } catch (error) {
      this.showError(error.message)
    }
  }

  async toggleCompleted(event) {
    this.hideError()
    const button = event.currentTarget
    const taskId = button.dataset.taskId
    const currentCompleted = button.dataset.completed === "true"

    if (!taskId) {
      this.showError("Could not identify task to update.")
      return
    }

    try {
      const response = await fetch(`/tasks/${taskId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "X-CSRF-Token": this.csrfToken
        },
        body: JSON.stringify({
          task: {
            completed: !currentCompleted
          }
        })
      })

      if (!response.ok) {
        throw new Error("Could not update task.")
      }

      const updatedTask = await response.json()
      const listItem = this.listTarget.querySelector(`[data-task-id="${taskId}"]`)

      if (listItem) {
        listItem.outerHTML = this.taskItemMarkup(updatedTask)
      }
    } catch (error) {
      this.showError(error.message)
    }
  }

  taskItemMarkup(task) {
    const badge = task.completed
      ? '<span class="badge text-bg-success">Completed</span>'
      : '<span class="badge text-bg-secondary">Pending</span>'

    const toggleLabel = task.completed ? "Undo" : "Complete"
    const taskTextClass = task.completed ? "task-text completed" : "task-text"
    const dueDateMarkup = task.due_date
      ? `<div class="task-due-date-text">Due: ${this.formatDueDate(task.due_date)}</div>`
      : ""

    return `
      <li class="task-item list-group-item d-flex justify-content-between align-items-center" data-task-id="${task.id}">
        <div>
          <span class="${taskTextClass}">${this.escapeHtml(task.description)}</span>
          ${dueDateMarkup}
        </div>
        <div class="d-flex align-items-center gap-2">
          ${badge}
          <button
            type="button"
            class="task-toggle btn btn-outline-success btn-sm"
            data-action="click->tasks#toggleCompleted"
            data-task-id="${task.id}"
            data-completed="${task.completed}"
          >
            ${toggleLabel}
          </button>
          <button
            type="button"
            class="task-delete btn btn-outline-danger btn-sm"
            data-action="click->tasks#destroy"
            data-task-id="${task.id}"
          >
            Delete
          </button>
        </div>
      </li>
    `
  }

  toggleTheme() {
    const currentTheme = document.documentElement.getAttribute("data-bs-theme") || "light"
    const nextTheme = currentTheme === "dark" ? "light" : "dark"
    this.applyTheme(nextTheme)
    localStorage.setItem("tasks-theme", nextTheme)
  }

  applyTheme(theme) {
    document.documentElement.setAttribute("data-bs-theme", theme)

    if (this.hasThemeToggleTarget) {
      this.themeToggleTarget.textContent = theme === "dark" ? "Light mode" : "Dark mode"
    }
  }

  showError(message) {
    this.errorTarget.textContent = message
    this.errorTarget.hidden = false
  }

  hideError() {
    this.errorTarget.textContent = ""
    this.errorTarget.hidden = true
  }

  escapeHtml(text) {
    return text
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll("\"", "&quot;")
      .replaceAll("'", "&#39;")
  }

  formatDueDate(dateString) {
    const parsedDate = new Date(dateString)

    if (Number.isNaN(parsedDate.getTime())) {
      return this.escapeHtml(dateString)
    }

    return parsedDate.toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short"
    })
  }

  get csrfToken() {
    return document.querySelector("meta[name='csrf-token']")?.content || ""
  }

  get preferredTheme() {
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark"
    }

    return "light"
  }
}