import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Dimensions,
  SafeAreaView, ActivityIndicator, Alert
} from 'react-native';
import { BarChart, PieChart } from "react-native-chart-kit";
import api from '../services/api';

const screenWidth = Dimensions.get("window").width;

const GraphicsScreen = () => {
  const [personeller, setPersoneller] = useState([]);
  const [birimler, setBirimler] = useState([]);
  const [loading, setLoading] = useState(true);

  const COLORS = ['#64ffda', '#48bfe3', '#f44336', '#ffeb3b', '#9c27b0', '#ffa726'];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [pRes, bRes] = await Promise.all([
        api.get('/personel'),
        api.get('/personel/birimler')
      ]);
      setPersoneller(pRes.data);
      setBirimler(bRes.data);
    } catch (err) {
      Alert.alert("Hata", "Veriler yüklenirken bir sorun oluştu.");
    } finally {
      setLoading(false);
    }
  };

  // Grafik Verilerini Hazırlama
  const chartData = birimler.map(b => ({
    name: b.BirimAdi,
    kisiSayisi: personeller.filter(p => p.BirimId === b.ID).length
  })).filter(item => item.kisiSayisi > 0);

  // Bar Chart Formatı
  const barData = {
    labels: chartData.map(item => item.name),
    datasets: [{ data: chartData.map(item => item.kisiSayisi) }]
  };

  // Pie Chart Formatı
  const pieData = chartData.map((item, index) => ({
    name: item.name,
    population: item.kisiSayisi,
    color: COLORS[index % COLORS.length],
    legendFontColor: "#8892b0",
    legendFontSize: 12
  }));

  const chartConfig = {
    backgroundGradientFrom: "#112240",
    backgroundGradientTo: "#112240",
    color: (opacity = 1) => `rgba(100, 255, 218, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(136, 146, 176, ${opacity})`,
    barPercentage: 0.6,
    decimalPlaces: 0,
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#64ffda" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>
        <Text style={styles.header}>📊 Sistem Analizi</Text>

        {/* STAT CARDS */}
        <View style={styles.cardGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Toplam Personel</Text>
            <Text style={styles.statNumber}>{personeller.length}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Aktif Birim</Text>
            <Text style={styles.statNumber}>{birimler.length}</Text>
          </View>
        </View>

        {/* BAR CHART */}
        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>Birim Dağılımı (Kişi)</Text>
          <BarChart
            data={barData}
            width={screenWidth - 40}
            height={220}
            chartConfig={chartConfig}
            verticalLabelRotation={30}
            fromZero={true}
            style={styles.chartStyle}
          />
        </View>

        {/* PIE CHART */}
        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>Personel Yüzdesi</Text>
          <PieChart
            data={pieData}
            width={screenWidth - 40}
            height={200}
            chartConfig={chartConfig}
            accessor={"population"}
            backgroundColor={"transparent"}
            paddingLeft={"15"}
            absolute // Yüzde yerine sayı gösterir, yüzde için hesaplama eklenebilir
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0a192f' },
  container: { flex: 1, padding: 20 },
  loadingContainer: { flex: 1, backgroundColor: '#0a192f', justifyContent: 'center', alignItems: 'center' },
  header: { fontSize: 24, fontWeight: 'bold', color: '#64ffda', marginBottom: 20 },

  cardGrid: { flexDirection: 'row', gap: 15, marginBottom: 25 },
  statCard: {
    flex: 1,
    backgroundColor: '#112240',
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#233554',
    alignItems: 'center'
  },
  statLabel: { color: '#8892b0', fontSize: 12, fontWeight: '600' },
  statNumber: { color: '#64ffda', fontSize: 32, fontWeight: 'bold', marginTop: 5 },

  chartContainer: {
    backgroundColor: '#112240',
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#233554',
    marginBottom: 20
  },
  chartTitle: { color: '#ccd6f6', fontSize: 16, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
  chartStyle: { marginVertical: 8, borderRadius: 12 }
});

export default GraphicsScreen;