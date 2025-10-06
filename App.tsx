import React, { useEffect, useState } from 'react';
import {
  StatusBar,
  StyleSheet,
  useColorScheme,
  View,
  Text,
  ScrollView,
  Button,
} from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import branch, { BranchEvent } from 'react-native-branch';
import BranchLinkGenerator from './BranchLinkGenerator';
import ReferralButton from './ReferralButton';

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const [branchData, setBranchData] = useState<any>(null);

  useEffect(() => {
    const handleBranchLink = (data: any) => {
      console.log('Navigating with data:', data);
      // Example navigation logic
    };

    const branchSubscription = branch.subscribe(({ error, params, uri }) => {
      if (error) {
        console.error('Error from Branch: ' + error);
        return;
      }

      console.log('Branch URI:', uri);
      console.log('Branch link params:', params);
      setBranchData(params);

      if (params) {
        if (params['+clicked_branch_link']) {
          console.log('Branch link opened:', params);

          let userId = '';
          const canonical_identifier = params.$canonical_identifier;
          if (typeof canonical_identifier === 'string') {
            const conicalpath = canonical_identifier.split('/');
            if (conicalpath.length > 0) {
              userId = conicalpath[1];
            }
          }

          if (
            params.screen !== undefined &&
            params.itemId !== undefined
          ) {
            let data = {
              redirectPage: params.screen,
              deeplinkId: params.itemId,
              userId: userId,
            };
            handleBranchLink(data);
          }

          const deeplinkPath = params.$deeplink_path;
          if (typeof deeplinkPath === 'string') {
            const path = deeplinkPath.split('/');
            let redirectPage = '';
            let redirectId = '';

            if (path.length > 0) {
              redirectPage = path[0];
              if (path.length > 1) {
                redirectId = path[1];
              }
            }

            let data = {
              redirectPage: redirectPage,
              deeplinkId: redirectId,
              userId: userId,
            };

            console.log('Branch link data:', data);
            handleBranchLink(data);
          }
        } else if (params['+non_branch_link']) {
          console.log('Non-Branch link:', uri);
        } else {
          console.log('Branch initialized without a direct link click:', params);
        }
      }
    });

    return () => {
      branchSubscription();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <AppContent params={branchData} />
    </SafeAreaProvider>
  );
}

function AppContent({ params }: { params: any }) {
  const safeAreaInsets = useSafeAreaInsets();
  const [latData, setLatData] = useState<any>(null);
  const hasParams = params && Object.keys(params).length > 0;

  // 👉 Event Logging Function
  const logPurchaseEvent = async () => {
    try {
      const buo = await branch.createBranchUniversalObject('item/12345', {
        canonicalUrl: 'https://branch.io/item/12345',
        title: 'My Item Title',
        contentMetadata: {
          quantity: 1,
          price: 23.2,
          sku: '1994320302',
          productName: 'my_product_name1',
          productBrand: 'my_prod_Brand1',
          customMetadata: {
            custom_key1: 'custom_value1',
            custom_key2: 'custom_value2',
          },
        },
      });

      const eventParams = {
        transaction_id: 'tras_Id_1232343434',
        currency: 'USD',
        revenue: 180.2,
        shipping: 10.5,
        tax: 13.5,
        coupon: 'promo-1234',
        affiliation: 'high_fi',
        description: 'Preferred purchase',
        purchase_loc: 'Palo Alto',
        store_pickup: 'unavailable',
        customData: {
          Custom_Event_Property_Key1: 'Custom_Event_Property_val1',
          Custom_Event_Property_Key2: 'Custom_Event_Property_val2',
        },
      };

      const event = new BranchEvent(BranchEvent.Purchase, [buo], eventParams);
      await event.logEvent();

      console.log('Branch purchase event logged successfully.');
    } catch (error) {
      console.error('Failed to log Branch event:', error);
    }
  };

  // 👉 Fetch Last Attributed Touch (LAT) Data
  const fetchLatData = async () => {
    try {
      const attributionWindow = 1;
      const lat = await branch.lastAttributedTouchData(attributionWindow);
      console.log(attributionWindow);
      console.log('LAT Data:', lat);
      setLatData(lat);
    } catch (error) {
      console.error('Error fetching LAT data:', error);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: safeAreaInsets.top }]}>
      <Text style={styles.header}>🚀 Hola Welcome to the React Native Branch App</Text>

      {!hasParams ? (
        <Text style={styles.placeholder}>
          Open this app using a Branch deep link to see the link data displayed here.
        </Text>
      ) : (
        <>
          <Text style={styles.subheader}>🔗 Branch Link Params:</Text>
          <ScrollView style={styles.scroll}>
            <Text selectable style={styles.paramsText}>
              {JSON.stringify(params, null, 2)}
            </Text>
            <BranchLinkGenerator />
            <ReferralButton />
          </ScrollView>
        </>
      )}

      {/* 👉 Trigger Branch Event Logging */}
      <View style={{ marginTop: 20 }}>
        <Button title="Log Purchase Event" onPress={logPurchaseEvent} />
      </View>

      {/* 👉 Trigger Fetch LAT Data */}
      <View style={{ marginTop: 10 }}>
        <Button title="Fetch LAT Data" onPress={fetchLatData} />
      </View>

      {/* 👉 Show LAT Data if Available */}
      {latData && (
        <>
          <Text style={styles.subheader}>📌 Last Attributed Touch (LAT) Data:</Text>
          <ScrollView style={styles.scroll}>
            <Text selectable style={styles.paramsText}>
              {JSON.stringify(latData, null, 2)}
            </Text>
          </ScrollView>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
    padding: 16,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
    color: '#333',
  },
  subheader: {
    fontSize: 18,
    fontWeight: '600',
    marginVertical: 8,
    color: '#333',
  },
  scroll: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    padding: 10,
    borderRadius: 8,
    marginBottom: 16,
  },
  paramsText: {
    fontSize: 14,
    color: '#000',
    fontFamily: 'Courier',
  },
  placeholder: {
    fontSize: 16,
    fontStyle: 'italic',
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
  },
});

export default App;
