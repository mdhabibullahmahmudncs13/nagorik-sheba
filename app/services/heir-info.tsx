import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  FlatList,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { getHeirsByFamilyId, getHeirsByNID } from '../../lib/database';
import { Heir } from '../../lib/types';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Card } from '../../components/Card';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { Colors, withOpacity } from '../../constants/colors';
import { FontSize, FontWeight } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

type SearchType = 'family' | 'nid';
type ViewType = 'tree' | 'list';

export default function HeirInfoScreen() {
  const { user } = useAuth();
  const [searchType, setSearchType] = useState<SearchType>('family');
  const [viewType, setViewType] = useState<ViewType>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [heirs, setHeirs] = useState<Heir[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      Alert.alert('Required', `Please enter a ${searchType === 'family' ? 'family registration number' : 'NID'}`);
      return;
    }

    try {
      setIsLoading(true);
      setHasSearched(true);

      let results: Heir[];
      if (searchType === 'family') {
        results = await getHeirsByFamilyId(searchQuery.trim());
      } else {
        results = await getHeirsByNID(searchQuery.trim());
      }

      setHeirs(results);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to search');
    } finally {
      setIsLoading(false);
    }
  };

  const buildFamilyTree = (heirs: Heir[]) => {
    // Build a tree structure from flat heir list
    const roots: Heir[] = heirs.filter((h) => !h.parent_id);
    const children: Record<string, Heir[]> = {};

    heirs.forEach((heir) => {
      if (heir.parent_id) {
        if (!children[heir.parent_id]) {
          children[heir.parent_id] = [];
        }
        children[heir.parent_id].push(heir);
      }
    });

    return { roots, children };
  };

  const renderTreeNode = (heir: Heir, children: Record<string, Heir[]>, depth: number = 0) => {
    const heirChildren = children[heir.$id] || [];

    return (
      <View key={heir.$id} style={[styles.treeNode, { marginLeft: depth * 20 }]}>
        <View style={styles.treeNodeContent}>
          {depth > 0 && <View style={styles.treeLine} />}
          <Card elevated style={styles.treeCard}>
            <Text style={styles.heirName}>{heir.heir_name}</Text>
            <Text style={styles.heirRelationship}>{heir.relationship}</Text>
            <Text style={styles.heirOrder}>Order: #{heir.succession_order}</Text>
            <Text style={styles.heirNid}>NID: {heir.nid}</Text>
          </Card>
        </View>
        {heirChildren.map((child) => renderTreeNode(child, children, depth + 1))}
      </View>
    );
  };

  const renderTreeView = () => {
    const { roots, children } = buildFamilyTree(heirs);

    if (roots.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No family tree data found</Text>
        </View>
      );
    }

    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.treeContainer}>
          {roots.map((root) => renderTreeNode(root, children))}
        </View>
      </ScrollView>
    );
  };

  const renderListView = () => (
    <FlatList
      data={heirs.sort((a, b) => a.succession_order - b.succession_order)}
      keyExtractor={(item) => item.$id}
      renderItem={({ item, index }) => (
        <Card elevated style={styles.heirCard}>
          <View style={styles.heirHeader}>
            <View style={styles.orderBadge}>
              <Text style={styles.orderText}>#{item.succession_order}</Text>
            </View>
            <Text style={styles.heirName}>{item.heir_name}</Text>
          </View>
          <View style={styles.heirDetails}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Relationship:</Text>
              <Text style={styles.detailValue}>{item.relationship}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>NID:</Text>
              <Text style={styles.detailValue}>{item.nid}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Family ID:</Text>
              <Text style={styles.detailValue}>{item.family_id}</Text>
            </View>
          </View>
        </Card>
      )}
      ListEmptyComponent={
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No heirs found</Text>
        </View>
      }
      scrollEnabled={false}
    />
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Heir Information</Text>
        <Text style={styles.headerSubtitle}>Search family succession records</Text>
      </View>

      <Card elevated style={styles.searchCard}>
        <Text style={styles.sectionTitle}>Search By</Text>
        <View style={styles.searchTypeContainer}>
          <TouchableOpacity
            style={[styles.searchTypeBtn, searchType === 'family' && styles.searchTypeBtnActive]}
            onPress={() => { setSearchType('family'); setSearchQuery(''); setHeirs([]); setHasSearched(false); }}
          >
            <Text style={[styles.searchTypeBtnText, searchType === 'family' && styles.searchTypeBtnTextActive]}>
              Family Registration No.
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.searchTypeBtn, searchType === 'nid' && styles.searchTypeBtnActive]}
            onPress={() => { setSearchType('nid'); setSearchQuery(''); setHeirs([]); setHasSearched(false); }}
          >
            <Text style={[styles.searchTypeBtnText, searchType === 'nid' && styles.searchTypeBtnTextActive]}>
              NID Number
            </Text>
          </TouchableOpacity>
        </View>

        <Input
          label="Search"
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder={searchType === 'family' ? 'Enter family registration number' : 'Enter NID number'}
          keyboardType="default"
        />

        
<Button
          title="Search"
          onPress={handleSearch}
          loading={isLoading}
          disabled={isLoading}
        />
      </Card>

      {isLoading && <LoadingSpinner message="Searching records..." />}

      {!isLoading && hasSearched && (
        <>
          <View style={styles.resultsHeader}>
            <Text style={styles.resultsCount}>
              {heirs.length} heir{heirs.length !== 1 ? 's' : ''} found
            </Text>
            {heirs.length > 0 && (
              <View style={styles.viewToggle}>
                <TouchableOpacity
                  style={[styles.viewBtn, viewType === 'list' && styles.viewBtnActive]}
                  onPress={() => setViewType('list')}
                >
                  <Text style={[styles.viewBtnText, viewType === 'list' && styles.viewBtnTextActive]}>
                    List
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.viewBtn, viewType === 'tree' && styles.viewBtnActive]}
                  onPress={() => setViewType('tree')}
                >
                  <Text style={[styles.viewBtnText, viewType === 'tree' && styles.viewBtnTextActive]}>
                    Tree
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {heirs.length > 0 && (
            viewType === 'list' ? renderListView() : renderTreeView()
          )}

          {heirs.length === 0 && (
            <Card elevated style={styles.noResultsCard}>
              <Text style={styles.noResultsIcon}>🔍</Text>
              <Text style={styles.noResultsTitle}>No Records Found</Text>
              <Text style={styles.noResultsText}>
                No heir information found for the provided {searchType === 'family' ? 'family registration number' : 'NID'}.
                Please verify the number and try again.
              </Text>
            </Card>
          )}
        </>
      )}

      {!hasSearched && (
        <Card elevated style={styles.infoCard}>
          <Text style={styles.infoTitle}>ℹ️ About Heir Information</Text>
          <Text style={styles.infoText}>
            This service allows you to search for family succession records.
            You can search by:{'\n\n'}
            • Family Registration Number - to view all heirs in a family{'\n'}
            • NID Number - to find specific heir records{'\n\n'}
            Records are maintained by the union parishad and updated by authorized administrators.
          </Text>
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  contentContainer: {
    padding: Spacing.md,
  },
  header: {
    padding: Spacing.lg,
    backgroundColor: Colors.primary,
    marginHorizontal: -Spacing.md,
    marginTop: -Spacing.md,
    marginBottom: Spacing.md,
  },
  headerTitle: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.white,
    marginBottom: Spacing.xs,
  },
  headerSubtitle: {
    fontSize: FontSize.md,
    color: withOpacity(Colors.white, 0.8),
  },
  searchCard: {
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  searchTypeContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  searchTypeBtn: {
    flex: 1,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  searchTypeBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  searchTypeBtnText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
    textAlign: 'center',
  },
  searchTypeBtnTextActive: {
    color: Colors.white,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  resultsCount: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
  },
  viewToggle: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    overflow: 'hidden',
  },
  viewBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.white,
  },
  viewBtnActive: {
    backgroundColor: Colors.primary,
  },
  viewBtnText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  viewBtnTextActive: {
    color: Colors.white,
    fontWeight: FontWeight.bold,
  },
  heirCard: {
    marginBottom: Spacing.md,
  },
  heirHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  orderBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  orderText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: Colors.white,
  },
  heirName: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    flex: 1,
  },
  heirDetails: {
    marginTop: Spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: Spacing.xs,
  },
  detailLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.textSecondary,
    width: 100,
  },
  detailValue: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.text,
  },
  heirRelationship: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: FontWeight.medium,
  },
  heirOrder: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  heirNid: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  treeContainer: {
    padding: Spacing.md,
  },
  treeNode: {
    marginBottom: Spacing.sm,
  },
  treeNodeContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  treeLine: {
    width: 2,
    height: '100%',
    backgroundColor: Colors.border,
    marginRight: Spacing.sm,
  },
  treeCard: {
    minWidth: 160,
    marginBottom: Spacing.sm,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  emptyText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  noResultsCard: {
    alignItems: 'center',
    padding: Spacing.xl,
  },
  noResultsIcon: {
    fontSize: 48,
    marginBottom: Spacing.md,
  },
  noResultsTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  noResultsText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  infoCard: {
    backgroundColor: withOpacity(Colors.info, 0.06),
    borderLeftWidth: 4,
    borderLeftColor: Colors.info,
  },
  infoTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.info,
    marginBottom: Spacing.sm,
  },
  infoText: {
    fontSize: FontSize.sm,
    color: Colors.text,
    lineHeight: 22,
  },
});
