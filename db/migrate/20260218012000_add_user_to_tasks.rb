class AddUserToTasks < ActiveRecord::Migration[8.1]
  def change
    add_reference :tasks, :user, foreign_key: true unless column_exists?(:tasks, :user_id)
  end
end
