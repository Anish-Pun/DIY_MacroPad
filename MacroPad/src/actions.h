#pragma once

#include <cstdint>
#include "ble.h"

class SwitchActions {
public:
    explicit SwitchActions(BleHid& ble);

    void press(size_t index);
    void release(size_t index);

private:
    BleHid& ble_;
};
