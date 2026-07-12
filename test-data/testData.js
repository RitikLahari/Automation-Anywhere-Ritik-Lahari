const taskBotData = {
  description: 'Task Bot created using Playwright JavaScript automation',
  message: 'Automation assignment completed successfully',
};

const formData = {
  description: 'Form created using Playwright JavaScript automation',

  firstTextbox: {
    label: 'First Name',
    minLength: '2',
    maxLength: '30',
    hint: 'Enter your first name',
    tooltip: 'First name is required',
    defaultValue: 'Ritik',
  },

  secondTextbox: {
  label: 'Last Name',
  minLength: '2',
  maxLength: '30',
  hint: 'Enter your last name',
  tooltip: 'Enter your last name',
  defaultValue: 'Lahari',
},

  rules: {
    rule1: 'Rule1',
    rule2: 'Rule2',
    rule3: 'Rule3',
  },
};

module.exports = {
  taskBotData,
  formData,
};