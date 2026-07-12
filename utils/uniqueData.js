function uniqueName(prefix) {
  return `${prefix}_${Date.now()}`;
}

module.exports = {
  uniqueName,
};