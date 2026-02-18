class TasksController < ApplicationController
  before_action :require_login
  before_action :set_task, only: [:show, :update, :destroy]

  # GET /tasks
  def index
    @tasks = current_user.tasks.order(created_at: :desc)

    respond_to do |format|
      format.html
      format.json { render json: @tasks }
    end
  end

  # GET /tasks/:id
  def show
    render json: @task
  end

  # POST /tasks
  def create
    @task = current_user.tasks.build(task_params)

    if @task.save
      render json: @task, status: :created
    else
      render json: @task.errors, status: :unprocessable_entity
    end
  end

  # PUT /tasks/:id
  def update
    if @task.update(task_params)
      render json: @task
    else
      render json: @task.errors, status: :unprocessable_entity
    end
  end

  # DELETE /tasks/:id
  def destroy
    @task.destroy

    head :no_content
  end

  private

  def task_params
    permitted_params = params.require(:task).permit(:description, :completed, :due_date, :duedate)

    if permitted_params[:due_date].blank? && permitted_params[:duedate].present?
      permitted_params[:due_date] = permitted_params[:duedate]
    end

    permitted_params.except(:duedate)
  end

  def set_task
    @task = current_user.tasks.find(params[:id])
  end
end