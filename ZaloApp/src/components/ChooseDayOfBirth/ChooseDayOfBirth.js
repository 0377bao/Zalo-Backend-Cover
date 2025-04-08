import React, { useState, useMemo } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import DropDown from "../DropDown/DropDown";
const generateDayMonthYear = (type) => {
  const result = [];
  switch (type) {
    case "DAY": {
      for (let i = 1; i <= 31; i++) {
        result.push({ label: i, value: i });
      }
      return result;
    }
    case "MONTH": {
      for (let i = 1; i <= 12; i++) {
        result.push({ label: i, value: i });
      }
      return result;
    }
    case "YEAR": {
      for (let i = 1950; i <= 2090; i++) {
        result.push({ label: i, value: i });
      }
      return result;
    }
  }
};
const ChooseDayOfBirth = ({ width, handleAcceptDayOfBirth }) => {
  const [day, setDay] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const dataDay = useMemo(() => generateDayMonthYear("DAY"), []);
  const dataMonth = useMemo(() => generateDayMonthYear("MONTH"), []);
  const dataYear = useMemo(() => generateDayMonthYear("YEAR"), []);
  return (
    <View
      style={{
        width: width,
        height: "100%",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <View
        style={{
          width: width,
          flexDirection: "row",
          justifyContent: "space-around",
        }}
      >
        <DropDown
          width={width / 4}
          title={"Ngày"}
          data={dataDay}
          value={day}
          setValue={setDay}
        />
        <DropDown
          width={width / 4}
          title={"Tháng"}
          data={dataMonth}
          value={month}
          setValue={setMonth}
        />
        <DropDown
          width={width / 4}
          title={"Năm"}
          data={dataYear}
          value={year}
          setValue={setYear}
        />
      </View>
      <TouchableOpacity
        style={{
          marginTop: 40,
          width: 100,
          height: 40,
          backgroundColor: "#5ad5f7",
          borderRadius: 10,
          justifyContent: "center",
          alignItems: "center",
          alignSelf: "center",
        }}
        onPress={() => handleAcceptDayOfBirth(day, month, year)}
      >
        <Text style={{ color: "white", fontSize: 17 }}>Xác nhận</Text>
      </TouchableOpacity>
    </View>
  );
};

export default ChooseDayOfBirth;
