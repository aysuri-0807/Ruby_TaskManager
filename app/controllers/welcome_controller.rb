class WelcomeController < ApplicationController
  def index
    redirect_to tasks_path, notice: "Welcome back!" if current_user
  end
end
