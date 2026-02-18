class AddDueDateToTasks < ActiveRecord::Migration[8.1]
  def change
    add_column :tasks, :due_date, :datetime unless column_exists?(:tasks, :due_date)
  end
end
