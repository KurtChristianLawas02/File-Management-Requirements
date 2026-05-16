const { DataTypes } = require('sequelize');

const normalizeTableName = (table) => {
  if (typeof table === 'string') return table;
  return Object.values(table)[0];
};

const ensureSchema = async (sequelize) => {
  const queryInterface = sequelize.getQueryInterface();
  const tables = await queryInterface.showAllTables();
  const tableNames = tables.map(normalizeTableName);

  if (!tableNames.includes('requirements')) {
    return;
  }

  const requirements = await queryInterface.describeTable('requirements');

  if (!requirements.assigned_to) {
    await queryInterface.addColumn('requirements', 'assigned_to', {
      type: DataTypes.STRING(36),
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE'
    });
  }

  const indexes = await queryInterface.showIndex('requirements');
  const hasAssignedToIndex = indexes.some((index) => index.name === 'idx_requirements_assigned_to');

  if (!hasAssignedToIndex) {
    await queryInterface.addIndex('requirements', ['assigned_to'], {
      name: 'idx_requirements_assigned_to'
    });
  }

  if (!tableNames.includes('uploads')) {
    return;
  }

  const uploads = await queryInterface.describeTable('uploads');

  if (!uploads.submission_date) {
    await queryInterface.addColumn('uploads', 'submission_date', {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    });
  }
};

module.exports = ensureSchema;
