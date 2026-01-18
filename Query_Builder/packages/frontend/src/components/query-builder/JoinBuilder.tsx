import React from 'react';
import { DatabaseSchema, JoinClause, UserPermissions, JoinType } from '../../types/query';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

interface JoinBuilderProps {
  selectedTable: string;
  schema: DatabaseSchema;
  permissions: UserPermissions;
  joins: JoinClause[];
  onJoinsChange: (joins: JoinClause[]) => void;
  className?: string;
}

export const JoinBuilder: React.FC<JoinBuilderProps> = ({
  selectedTable,
  schema,
  permissions,
  joins,
  onJoinsChange,
  className = ''
}) => {
  // Get available relationships from the selected table
  const availableRelationships = schema.relationships.filter(rel => 
    (rel.fromTable === selectedTable || rel.toTable === selectedTable) &&
    permissions.tables[rel.fromTable]?.read === true &&
    permissions.tables[rel.toTable]?.read === true
  );

  // Get tables that can be joined
  const getJoinableTable = (relationship: typeof availableRelationships[0]) => {
    return relationship.fromTable === selectedTable ? relationship.toTable : relationship.fromTable;
  };

  // Get the correct column mapping for a relationship
  const getJoinColumns = (relationship: typeof availableRelationships[0]) => {
    if (relationship.fromTable === selectedTable) {
      return {
        left: `${selectedTable}.${relationship.fromColumn}`,
        right: `${relationship.toTable}.${relationship.toColumn}`
      };
    } else {
      return {
        left: `${selectedTable}.${relationship.toColumn}`,
        right: `${relationship.fromTable}.${relationship.fromColumn}`
      };
    }
  };

  const joinTypes: JoinType[] = ['INNER', 'LEFT', 'RIGHT'];

  const addJoin = () => {
    if (availableRelationships.length === 0) return;

    // Find a relationship that connects to a table not already joined
    const joinedTables = [selectedTable, ...joins.map(j => j.table)];
    const validRelationship = availableRelationships.find(rel => {
      const joinableTable = getJoinableTable(rel);
      return !joinedTables.includes(joinableTable);
    });

    if (!validRelationship) {
      // If no new tables can be joined, use the first available relationship
      const firstRelationship = availableRelationships[0];
      const joinableTable = getJoinableTable(firstRelationship);
      const columns = getJoinColumns(firstRelationship);

      const newJoin: JoinClause = {
        type: 'INNER',
        table: joinableTable,
        on: columns
      };

      onJoinsChange([...joins, newJoin]);
      return;
    }

    const joinableTable = getJoinableTable(validRelationship);
    const columns = getJoinColumns(validRelationship);

    const newJoin: JoinClause = {
      type: 'INNER',
      table: joinableTable,
      on: columns
    };

    onJoinsChange([...joins, newJoin]);
  };

  const updateJoin = (index: number, updates: Partial<JoinClause>) => {
    const newJoins = [...joins];
    newJoins[index] = { ...newJoins[index], ...updates };
    onJoinsChange(newJoins);
  };

  const removeJoin = (index: number) => {
    const newJoins = joins.filter((_, i) => i !== index);
    onJoinsChange(newJoins);
  };

  // Get available relationships for a specific join
  const getAvailableRelationshipsForJoin = (currentJoin: JoinClause) => {
    console.log({currentJoin});
    // Include relationships from the main table and any already joined tables
    const joinedTables = [selectedTable, ...joins.map(j => j.table)];
    
    return schema.relationships.filter(rel => {
      // Check if this relationship connects our current set of tables to a new table
      const fromTableInSet = joinedTables.includes(rel.fromTable);
      const toTableInSet = joinedTables.includes(rel.toTable);
      
      // We want relationships where exactly one table is in our set (to connect to new tables)
      // OR both tables are in our set (for additional constraints between already joined tables)
      const isValidConnection = (fromTableInSet && !toTableInSet) || 
                               (!fromTableInSet && toTableInSet) ||
                               (fromTableInSet && toTableInSet);
      
      // Check permissions
      const hasPermissions = permissions.tables[rel.fromTable]?.read === true &&
                           permissions.tables[rel.toTable]?.read === true;
      
      return isValidConnection && hasPermissions;
    });
  };

  const updateJoinFromRelationship = (index: number, relationshipIndex: number) => {
    const availableRels = getAvailableRelationshipsForJoin(joins[index]);
    const relationship = availableRels[relationshipIndex];
    
    if (!relationship) return;

    const joinableTable = getJoinableTable(relationship);
    const columns = getJoinColumns(relationship);

    updateJoin(index, {
      table: joinableTable,
      on: columns
    });
  };

  return (
    <Card className={className}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Table Joins</h3>
        <Button
          variant="primary"
          size="sm"
          onClick={addJoin}
          disabled={availableRelationships.length === 0}
        >
          Add Join
        </Button>
      </div>

      {availableRelationships.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p>No relationships available for joining.</p>
          <p className="text-sm mt-1">
            Make sure the tables have defined foreign key relationships and you have permission to access them.
          </p>
        </div>
      )}

      {joins.length === 0 && availableRelationships.length > 0 && (
        <div className="text-center py-8 text-gray-500">
          <p>No joins configured. Click "Add Join" to join additional tables.</p>
        </div>
      )}

      <div className="space-y-4">
        {joins.map((join, index) => {
          const availableRels = getAvailableRelationshipsForJoin(join);
          
          return (
            <div key={index} className="p-4 bg-gray-50 rounded-md border">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-medium text-gray-700">
                  Join #{index + 1}
                </h4>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => removeJoin(index)}
                  className="text-red-600 border-red-300 hover:bg-red-50"
                >
                  Remove
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Join Type */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Join Type
                  </label>
                  <select
                    value={join.type}
                    onChange={(e) => updateJoin(index, { type: e.target.value as JoinType })}
                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {joinTypes.map(type => (
                      <option key={type} value={type}>
                        {type} JOIN
                      </option>
                    ))}
                  </select>
                </div>

                {/* Relationship Selection */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Relationship
                  </label>
                  <select
                    value={availableRels.findIndex(rel => {
                      const joinableTable = getJoinableTable(rel);
                      const columns = getJoinColumns(rel);
                      return joinableTable === join.table && 
                             columns.left === join.on.left && 
                             columns.right === join.on.right;
                    })}
                    onChange={(e) => updateJoinFromRelationship(index, parseInt(e.target.value))}
                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {availableRels.map((rel, relIndex) => {
                      const joinableTable = getJoinableTable(rel);
                      const tableMetadata = schema.tables.find(t => t.name === joinableTable);
                      return (
                        <option key={relIndex} value={relIndex}>
                          {tableMetadata?.displayName || joinableTable}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Join Condition Display */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Join Condition
                  </label>
                  <div className="px-2 py-1 bg-white border border-gray-300 rounded text-sm text-gray-600">
                    {join.on.left} = {join.on.right}
                  </div>
                </div>
              </div>

              {/* Relationship Type Info */}
              {(() => {
                const currentRel = availableRels.find(rel => {
                  const joinableTable = getJoinableTable(rel);
                  const columns = getJoinColumns(rel);
                  return joinableTable === join.table && 
                         columns.left === join.on.left && 
                         columns.right === join.on.right;
                });
                
                if (currentRel) {
                  return (
                    <div className="mt-2 text-xs text-gray-600">
                      <span className="font-medium">Relationship Type:</span> {currentRel.relationshipType.replace(/_/g, ' ')}
                    </div>
                  );
                }
                return null;
              })()}
            </div>
          );
        })}
      </div>

      {/* Available Relationships Info */}
      {availableRelationships.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Available Relationships:</h4>
          <div className="space-y-2">
            {availableRelationships.map((rel, index) => {
              const joinableTable = getJoinableTable(rel);
              const joinableTableMeta = schema.tables.find(t => t.name === joinableTable);
              const columns = getJoinColumns(rel);
              const isAlreadyJoined = joins.some(j => j.table === joinableTable);
              
              return (
                <div key={index} className={`text-sm p-2 rounded ${isAlreadyJoined ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50'}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-medium">{joinableTableMeta?.displayName || joinableTable}</span>
                      <span className="mx-2">→</span>
                      <span className="text-xs">{columns.left} = {columns.right}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-gray-500">
                        ({rel.relationshipType.replace(/_/g, ' ')})
                      </span>
                      {isAlreadyJoined && (
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          Joined
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          
          {/* Join Summary */}
          <div className="mt-3 text-xs text-gray-600">
            <p>
              <span className="font-medium">Current tables:</span> {selectedTable}
              {joins.length > 0 && `, ${joins.map(j => j.table).join(', ')}`}
            </p>
          </div>
        </div>
      )}
    </Card>
  );
};