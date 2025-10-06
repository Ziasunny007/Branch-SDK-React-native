import React, { useState } from 'react';
import {
  View,
  Text,
  Button,
  StyleSheet,
  Share,
  TouchableOpacity,
} from 'react-native';
import branch, { BranchEvent } from 'react-native-branch';

const generateUniqueId = () => {
  return 'item-' + Date.now().toString(36) + '-' + Math.random().toString(36).substr(2, 6);
};

export default function BranchLinkGenerator() {
  const [link, setLink] = useState(null);
  const [loading, setLoading] = useState(false);

  const generateBranchLink = async () => {
    setLoading(true);
    try {
      const uniqueId = generateUniqueId();
      const canonicalIdentifier = `referAndEarn/${uniqueId}`;

      const buo = await branch.createBranchUniversalObject(canonicalIdentifier, {
        locallyIndex: true,
        title: 'CashKaro App Referral',
        contentDescription: 'Share & Earn – Invite friends to CashKaro!',
        contentMetadata: {
          customMetadata: {
            r: 'username123', // replace with dynamic username if needed
            refName: encodeURI('ReferralUserName'), // replace with dynamic referral name
            source: 'android', // or 'ios' based on platform
          },
        },
      });

      const linkProperties = {
        feature: 'referral',
        channel: 'app',
        campaign: 'appReferral',
      };

      const shortUrlData = await buo.generateShortUrl(linkProperties);
      const shortUrl = shortUrlData.url;
      setLink(shortUrl);

      const event = new BranchEvent(BranchEvent.Purchase, [buo], {
        transaction_id: 'transaction_id_12345',
        currency: 'USD',
        revenue: 100.0,
        customData: {
          referral_event: 'share_referral',
        },
      });

      await event.logEvent();
    } catch (error) {
      console.error('Error generating Branch link:', error);
    }
    setLoading(false);
  };

  const shareLink = async () => {
    try {
      if (link) {
        await Share.share({
          message: link,
        });
      }
    } catch (error) {
      console.error('Error sharing link:', error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Branch Link Generator</Text>

      <Button
        title={loading ? 'Generating...' : 'Generate Branch Link'}
        onPress={generateBranchLink}
        disabled={loading}
      />

      {link && (
        <View style={styles.linkContainer}>
          <Text style={styles.linkText}>Generated Link:</Text>
          <Text style={styles.link}>{link}</Text>

          <TouchableOpacity style={styles.button} onPress={shareLink}>
            <Text style={styles.buttonText}>Share</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 22,
    marginBottom: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  linkContainer: {
    marginTop: 30,
    alignItems: 'center',
  },
  linkText: {
    fontSize: 16,
    marginBottom: 8,
  },
  link: {
    fontSize: 16,
    color: 'blue',
    textAlign: 'center',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#1E90FF',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 6,
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
  },
});
