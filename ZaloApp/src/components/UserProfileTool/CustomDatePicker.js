import React, { useEffect, useState, useRef  } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet } from 'react-native';

const CustomDateTimePicker = ({ onDateChange, initialDate  }) => {
  const today = new Date();
  const [selectedDay, setSelectedDay] = useState(initialDate.getDate());
  const [selectedMonth, setSelectedMonth] = useState(initialDate.getMonth() + 1); // Giữ tháng là 1-12
  const [selectedYear, setSelectedYear] = useState(initialDate.getFullYear());

  const dayRef = useRef(null);
  const monthRef = useRef(null);
  const yearRef = useRef(null);

  // Ensure the selected date is never in the future
  useEffect(() => {
    const today = new Date();
    const maxDay = today.getDate();
    const maxMonth = today.getMonth() + 1;
    const maxYear = today.getFullYear();
  
    const dayIndex = selectedDay - 1;
    const monthIndex = selectedMonth - 1;
    const yearIndex = 2024 - selectedYear;
  
    const isAfterToday = (selectedYear > maxYear) ||
      (selectedYear === maxYear && selectedMonth > maxMonth) ||
      (selectedYear === maxYear && selectedMonth === maxMonth && selectedDay > maxDay);
  
    if (isAfterToday) {
      setSelectedDay(maxDay);
      setSelectedMonth(maxMonth);
      setSelectedYear(maxYear);
    } else {
      onDateChange(selectedDay, String(selectedMonth).padStart(2, '0'), selectedYear);
    }
  
    if (dayRef.current && dayIndex >= 0 && dayIndex < 31) {
      dayRef.current.scrollToIndex({ index: dayIndex, animated: true });
    }
    if (monthRef.current && monthIndex >= 0 && monthIndex < 12) {
      monthRef.current.scrollToIndex({ index: monthIndex, animated: true });
    }
    if (yearRef.current && yearIndex >= 0 && yearIndex < 30) {
      yearRef.current.scrollToIndex({ index: yearIndex, animated: true });
    }
  }, [selectedDay, selectedMonth, selectedYear]);
  
  


  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  const months = Array.from({ length: 12 }, (_, i) => i + 1); 
  const years = Array.from({ length: 30 }, (_, i) => new Date().getFullYear() - i);

  const renderPicker = (data, selectedValue, setSelectedValue, ref) => (
    <FlatList
      ref={ref}
      data={data}
      keyExtractor={(item, index) => index.toString()}
      showsVerticalScrollIndicator={false}
      snapToAlignment="center"
      contentContainerStyle={styles.pickerList}
      getItemLayout={(data, index) => ({ length: 20, offset: 40 * index, index })}
      onScrollToIndexFailed={({ index, highestMeasuredFrameIndex }) => {
        const wait = new Promise(resolve => setTimeout(resolve, 100));
        wait.then(() => {
          ref.current?.scrollToIndex({ index: Math.min(index, highestMeasuredFrameIndex), animated: true });
        });
      }}
      renderItem={({ item }) => (
        <TouchableOpacity onPress={() => setSelectedValue(item)}>
          <Text style={[styles.dateText, item === selectedValue && styles.selectedText]}>
            {item}
          </Text>
        </TouchableOpacity>
      )}
    />
  );

  return (
    <View style={styles.pickerContainer}>
      <View style={styles.pickerColumn}>
        {renderPicker(days, selectedDay, setSelectedDay, dayRef)}
      </View>
      <View style={styles.pickerColumn}>
        {renderPicker(months, selectedMonth, setSelectedMonth, monthRef)}
      </View>
      <View style={styles.pickerColumn}>
        {renderPicker(years, selectedYear, setSelectedYear, yearRef)}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  pickerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flex: 1,
  },
  pickerColumn: {
    flex: 1,
    alignItems: 'center',
  },
  dateText: {
    fontSize: 16,
    paddingVertical: 10,
    textAlign: 'center',
    color: '#333',
  },
  selectedText: {
    color: '#2196F3',
    fontWeight: 'bold',
  },
});

export default CustomDateTimePicker;
