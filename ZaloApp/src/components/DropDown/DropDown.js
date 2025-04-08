import React, { useState } from "react";
import { View, Text } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";

const DropDown = ({ width, title, data, value, setValue }) => {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(data);

  return (
    <View style={{ width: width, marginTop: 10 }}>
      <Text style={{ marginBottom: 5 }}>{title}</Text>
      <DropDownPicker
        open={open}
        value={value}
        items={items}
        setOpen={setOpen}
        setValue={setValue}
        setItems={setItems}
        placeholder={title}
        containerStyle={{ height: 40, width: 100 }}
      />
    </View>
  );
};

export default DropDown;
